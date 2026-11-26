
import { useState, type FormEvent } from "react";
import { createIssue } from "../services/blockchain";

type NewIssueProps = {
    onCreated: () => Promise<void>;
};

function NewIssue({ onCreated }: NewIssueProps) {
    const [form, setForm] = useState({
        issueId: "",
        issueType: "StreetLight",
        location: "",
        description: "",
        reportDate: new Date().toISOString().slice(0, 10),
        priority: "Medium",
        reportedBy: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    function handleChange(
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            await createIssue(form);

            setMessage("Signalement enregistré avec succès sur la blockchain.");

            setForm({
                issueId: "",
                issueType: "StreetLight",
                location: "",
                description: "",
                reportDate: new Date().toISOString().slice(0, 10),
                priority: "Medium",
                reportedBy: ""
            });

            await onCreated();

        } catch (err: any) {
            console.error(err);

            setError(
                err.reason ||
                err.shortMessage ||
                err.message ||
                "Une erreur est survenue pendant l'enregistrement."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="content-card new-issue-card">

            <div className="section-header">
                <div>
                    <h2>Nouveau signalement urbain</h2>
                    <p>
                        Enregistrer un problème dans le registre blockchain
                    </p>
                </div>
            </div>

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="issue-form">

                <div className="form-grid">

                    <div className="form-group">
                        <label>Identifiant du signalement</label>
                        <input
                            type="text"
                            name="issueId"
                            value={form.issueId}
                            onChange={handleChange}
                            placeholder="Ex : CITY-2026-005"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Type de problème</label>
                        <select
                            name="issueType"
                            value={form.issueType}
                            onChange={handleChange}
                            required
                        >
                            <option value="StreetLight">Eclairage public</option>
                            <option value="Road">Voirie</option>
                            <option value="Waste">Collecte des déchets</option>
                            <option value="Water">Probleme d'eau</option>
                            <option value="GreenSpace">Espaces verts</option>
                            <option value="Other">Autre</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Localisation</label>
                        <input
                            type="text"
                            name="location"
                            value={form.location}
                            onChange={handleChange}
                            placeholder="Ex : Avenue Mohammed V"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Date du signalement</label>
                        <input
                            type="date"
                            name="reportDate"
                            value={form.reportDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Priorité</label>
                        <select
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            required
                        >
                            <option value="Low">Basse</option>
                            <option value="Medium">Moyenne</option>
                            <option value="High">Haute</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Déclarant</label>
                        <input
                            type="text"
                            name="reportedBy"
                            value={form.reportedBy}
                            onChange={handleChange}
                            placeholder="Ex : Citizen01"
                            required
                        />
                    </div>

                    <div className="form-group full-width">
                        <label>Description du problème</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Décrivez le problème rencontré..."
                            rows={5}
                            required
                        />
                    </div>

                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Enregistrement en cours..."
                            : "Enregistrer sur la blockchain"}
                    </button>
                </div>

                <p className="form-note">
                    La transaction nécessite une confirmation dans MetaMask.
                </p>

            </form>

        </section>
    );
}

export default NewIssue;
