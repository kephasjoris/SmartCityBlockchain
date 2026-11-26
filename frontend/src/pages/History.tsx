
import { useEffect, useState } from "react";

import {
    getAllIssues,
    getIssueHistory
} from "../services/blockchain";

type Issue = {
    id: number;
    issueId: string;
    issueType: string;
    location: string;
    description: string;
    reportDate: string;
    priority: string;
    assignedTo: string;
    status: number;
};

type HistoryEntry = {
    status: number;
    assignedTo: string;
    comment: string;
    actor: string;
    timestamp: number;
};

function History() {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [selectedId, setSelectedId] = useState("");
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function getStatusLabel(status: number) {
        const labels: Record<number, string> = {
            0: "Signalé",
            1: "Affecté",
            2: "En cours",
            3: "Résolu",
            4: "Clôturé"
        };

        return labels[status] || "Inconnu";
    }

    async function loadIssues() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllIssues();
            setIssues(data);

            if (data.length > 0) {
                setSelectedId(String(data[0].id));
            }
        } catch (err: any) {
            console.error(err);
            setError(
                err.message || "Impossible de charger les signalements."
            );
        } finally {
            setLoading(false);
        }
    }

    async function loadHistory(id: number) {
        try {
            setLoading(true);
            setError("");

            const data = await getIssueHistory(id);
            setHistory(data);
        } catch (err: any) {
            console.error(err);
            setHistory([]);
            setError(
                err.message || "Impossible de récupérer l'historique."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadIssues();
    }, []);

    useEffect(() => {
        if (selectedId) {
            loadHistory(Number(selectedId));
        } else {
            setHistory([]);
        }
    }, [selectedId]);

    const selectedIssue = issues.find(
        issue => issue.id === Number(selectedId)
    );

    function formatDate(timestamp: number) {
        if (!timestamp) {
            return "Date inconnue";
        }

        return new Date(timestamp * 1000).toLocaleString("fr-FR");
    }

    return (
        <section className="content-card history-card">

            <div className="section-header">
                <div>
                    <h2>Historique des interventions</h2>
                    <p>
                        Consultation des opérations enregistrées sur la blockchain
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={loadIssues}
                    disabled={loading}
                >
                    Actualiser
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="history-selector">

                <label htmlFor="issue-history">
                    Sélectionner un signalement
                </label>

                <select
                    id="issue-history"
                    value={selectedId}
                    onChange={event => setSelectedId(event.target.value)}
                    disabled={issues.length === 0}
                >
                    {issues.length === 0 && (
                        <option value="">
                            Aucun signalement disponible
                        </option>
                    )}

                    {issues.map(issue => (
                        <option
                            key={issue.id}
                            value={String(issue.id)}
                        >
                            {issue.issueId} — {issue.issueType}
                        </option>
                    ))}
                </select>

            </div>

            {selectedIssue && (
                <div className="history-issue-details">

                    <h3>{selectedIssue.issueId}</h3>

                    <div className="history-details-grid">
                        <p>
                            Type : <strong>{selectedIssue.issueType}</strong>
                        </p>

                        <p>
                            Localisation : <strong>{selectedIssue.location}</strong>
                        </p>

                        <p>
                            Priorité : <strong>{selectedIssue.priority}</strong>
                        </p>

                        <p>
                            Équipe : <strong>{selectedIssue.assignedTo || "Non affectée"}</strong>
                        </p>

                        <p>
                            Statut actuel : <strong>{getStatusLabel(selectedIssue.status)}</strong>
                        </p>

                        <p>
                            Date de déclaration : <strong>{selectedIssue.reportDate}</strong>
                        </p>
                    </div>

                    <p className="history-description">
                        {selectedIssue.description}
                    </p>

                </div>
            )}

            <div className="history-timeline">

                <h3>Chronologie des opérations</h3>

                {loading && (
                    <p className="empty-message">
                        Chargement de l'historique...
                    </p>
                )}

                {!loading && history.length === 0 && (
                    <p className="empty-message">
                        Aucun événement historique disponible.
                    </p>
                )}

                {!loading && history.map((entry, index) => (
                    <article className="history-event" key={index}>

                        <div className="history-marker"></div>

                        <div className="history-event-content">

                            <div className="history-event-header">
                                <strong>
                                    {getStatusLabel(entry.status)}
                                </strong>

                                <span>
                                    {formatDate(entry.timestamp)}
                                </span>
                            </div>

                            <p>
                                {entry.comment || "Aucun commentaire"}
                            </p>

                            {entry.assignedTo && (
                                <p>
                                    Équipe : <strong>{entry.assignedTo}</strong>
                                </p>
                            )}

                            <div className="history-actor">
                                Acteur blockchain :
                                <code>{entry.actor}</code>
                            </div>

                        </div>

                    </article>
                ))}

            </div>

        </section>
    );
}

export default History;
