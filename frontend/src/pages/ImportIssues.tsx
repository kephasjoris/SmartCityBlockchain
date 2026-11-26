
import { useState } from "react";
import * as XLSX from "xlsx";

import { createIssue } from "../services/blockchain";

type ImportedIssue = {
    issueId: string;
    issueType: string;
    location: string;
    description: string;
    reportDate: string;
    priority: string;
    reportedBy: string;
    assignedTo: string;
    status: string;
    selected: boolean;
    errors: string[];
};

const REQUIRED_COLUMNS = [
    "issueId",
    "issueType",
    "location",
    "description",
    "reportDate",
    "priority",
    "reportedBy",
    "assignedTo",
    "status"
];

function ImportIssues() {
    const [rows, setRows] = useState<ImportedIssue[]>([]);
    const [fileName, setFileName] = useState("");
    const [loading, setLoading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    function normalize(value: unknown): string {
        if (value === null || value === undefined) {
            return "";
        }

        return String(value).trim();
    }

    function formatExcelDate(value: unknown): string {
        if (value instanceof Date) {
            return value.toISOString().slice(0, 10);
        }

        if (typeof value === "number") {
            const date = XLSX.SSF.parse_date_code(value);

            if (date) {
                const month = String(date.m).padStart(2, "0");
                const day = String(date.d).padStart(2, "0");

                return `${date.y}-${month}-${day}`;
            }
        }

        return normalize(value);
    }

    function validateRow(
        row: Omit<ImportedIssue, "selected" | "errors">
    ): string[] {
        const errors: string[] = [];

        if (!row.issueId) errors.push("Identifiant manquant");
        if (!row.issueType) errors.push("Type manquant");
        if (!row.location) errors.push("Localisation manquante");
        if (!row.description) errors.push("Description manquante");
        if (!row.reportDate) errors.push("Date manquante");
        if (!row.priority) errors.push("Priorité manquante");
        if (!row.reportedBy) errors.push("Déclarant manquant");

        if (
            row.priority &&
            !["High", "Medium", "Low"].includes(row.priority)
        ) {
            errors.push("Priorité invalide (High, Medium ou Low)");
        }

        if (
            row.reportDate &&
            !/^\d{4}-\d{2}-\d{2}$/.test(row.reportDate)
        ) {
            errors.push("Date invalide (format YYYY-MM-DD)");
        }

        return errors;
    }

    async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        setFileName(file.name);
        setError("");
        setMessage("");
        setRows([]);
        setLoading(true);

        try {
            const buffer = await file.arrayBuffer();

            const workbook = XLSX.read(buffer, {
                type: "array",
                cellDates: true
            });

            const sheetName = workbook.SheetNames[0];

            if (!sheetName) {
                throw new Error("Le fichier ne contient aucune feuille.");
            }

            const worksheet = workbook.Sheets[sheetName];

            const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(
                worksheet,
                { defval: "" }
            );

            if (data.length === 0) {
                throw new Error("Le fichier ne contient aucune ligne.");
            }

            const columns = Object.keys(data[0]);

            const missingColumns = REQUIRED_COLUMNS.filter(
                column => !columns.includes(column)
            );

            if (missingColumns.length > 0) {
                throw new Error(
                    `Colonnes manquantes : ${missingColumns.join(", ")}`
                );
            }

            const imported: ImportedIssue[] = data.map(raw => {
                const row = {
                    issueId: normalize(raw.issueId),
                    issueType: normalize(raw.issueType),
                    location: normalize(raw.location),
                    description: normalize(raw.description),
                    reportDate: formatExcelDate(raw.reportDate),
                    priority: normalize(raw.priority),
                    reportedBy: normalize(raw.reportedBy),
                    assignedTo: normalize(raw.assignedTo),
                    status: normalize(raw.status)
                };

                const errors = validateRow(row);

                return {
                    ...row,
                    selected: errors.length === 0,
                    errors
                };
            });

            const seen = new Set<string>();

            imported.forEach(row => {
                const key = row.issueId.toLowerCase();

                if (key && seen.has(key)) {
                    row.errors.push("Identifiant dupliqué dans le fichier");
                    row.selected = false;
                }

                if (key) seen.add(key);
            });

            setRows(imported);

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Erreur lors de la lecture du fichier.");
        } finally {
            setLoading(false);
        }
    }

    function toggleRow(index: number) {
        setRows(previous =>
            previous.map((row, i) =>
                i === index && row.errors.length === 0
                    ? { ...row, selected: !row.selected }
                    : row
            )
        );
    }

    function toggleAll() {
        const validRows = rows.filter(row => row.errors.length === 0);
        const allSelected = validRows.every(row => row.selected);

        setRows(previous =>
            previous.map(row => ({
                ...row,
                selected: row.errors.length === 0 && !allSelected
            }))
        );
    }

    async function importSelected() {
        const selectedRows = rows.filter(
            row => row.selected && row.errors.length === 0
        );

        if (selectedRows.length === 0) {
            setError("Aucune ligne valide sélectionnée.");
            return;
        }

        try {
            setImporting(true);
            setError("");
            setMessage("");

            let successCount = 0;
            const failed: string[] = [];

            for (const row of selectedRows) {
                try {
                    await createIssue({
                        issueId: row.issueId,
                        issueType: row.issueType,
                        location: row.location,
                        description: row.description,
                        reportDate: row.reportDate,
                        priority: row.priority,
                        reportedBy: row.reportedBy
                    });
    

                    successCount++;
                } catch (err: any) {
                    console.error(err);
                    failed.push(
                        `${row.issueId}: ${
                            err.shortMessage || err.reason || err.message
                        }`
                    );
                }
            }

            setMessage(
                `${successCount} signalement(s) enregistré(s) avec succès.`
            );

            if (failed.length > 0) {
                setError(
                    `Échecs (${failed.length}) : ${failed.join(" | ")}`
                );
            }

            if (successCount > 0) {
                setRows(previous =>
                    previous.map(row => ({
                        ...row,
                        selected: false
                    }))
                );
            }

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Erreur lors de l'import.");
        } finally {
            setImporting(false);
        }
    }

    const validCount = rows.filter(row => row.errors.length === 0).length;
    const invalidCount = rows.length - validCount;
    const selectedCount = rows.filter(
        row => row.selected && row.errors.length === 0
    ).length;

    return (
        <section className="content-card import-card">

            <div className="section-header">
                <div>
                    <h2>Importation Excel / CSV</h2>
                    <p>
                        Importer plusieurs signalements vers la blockchain
                    </p>
                </div>
            </div>

            <div className="import-upload">

                <div className="import-upload-icon">
                    XLS
                </div>

                <h3>Importer un fichier de signalements</h3>

                <p>
                    Formats acceptés : Excel (.xlsx, .xls) et CSV (.csv)
                </p>

                <label className="file-select-button">
                    Choisir un fichier

                    <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleFile}
                        hidden
                    />
                </label>

                {fileName && (
                    <p className="selected-file">
                        Fichier sélectionné : <strong>{fileName}</strong>
                    </p>
                )}

                {loading && (
                    <p>Lecture et validation du fichier...</p>
                )}

            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {rows.length > 0 && (
                <>
                    <div className="import-statistics">

                        <div>
                            <strong>{rows.length}</strong>
                            <span>Total des lignes</span>
                        </div>

                        <div>
                            <strong>{validCount}</strong>
                            <span>Lignes valides</span>
                        </div>

                        <div>
                            <strong>{invalidCount}</strong>
                            <span>Lignes invalides</span>
                        </div>

                        <div>
                            <strong>{selectedCount}</strong>
                            <span>Lignes sélectionnées</span>
                        </div>

                    </div>

                    <div className="section-header import-preview-header">
                        <div>
                            <h3>Aperçu des données</h3>
                            <p>
                                Vérifiez les lignes avant leur enregistrement.
                            </p>
                        </div>

                        <button
                            className="primary-button"
                            onClick={toggleAll}
                        >
                            Tout sélectionner / désélectionner
                        </button>
                    </div>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Sélection</th>
                                    <th>Identifiant</th>
                                    <th>Type</th>
                                    <th>Localisation</th>
                                    <th>Description</th>
                                    <th>Date</th>
                                    <th>Priorité</th>
                                    <th>Déclarant</th>
                                    <th>Validation</th>
                                </tr>
                            </thead>

                            <tbody>
                                {rows.map((row, index) => (
                                    <tr key={`${row.issueId}-${index}`}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={row.selected}
                                                disabled={row.errors.length > 0}
                                                onChange={() => toggleRow(index)}
                                            />
                                        </td>

                                        <td>{row.issueId}</td>
                                        <td>{row.issueType}</td>
                                        <td>{row.location}</td>
                                        <td>{row.description}</td>
                                        <td>{row.reportDate}</td>
                                        <td>{row.priority}</td>
                                        <td>{row.reportedBy}</td>

                                        <td>
                                            {row.errors.length === 0 ? (
                                                <span className="import-valid">
                                                    Valide
                                                </span>
                                            ) : (
                                                <span
                                                    className="import-invalid"
                                                    title={row.errors.join(", ")}
                                                >
                                                    {row.errors.join(", ")}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="import-actions">
                        <button
                            className="primary-button"
                            onClick={importSelected}
                            disabled={importing || selectedCount === 0}
                        >
                            {importing
                                ? "Enregistrement en cours..."
                                : `Enregistrer ${selectedCount} signalement(s) sur la blockchain`}
                        </button>
                    </div>
                </>
            )}

        </section>
    );
}

export default ImportIssues;

