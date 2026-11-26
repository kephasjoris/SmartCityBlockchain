
import { useEffect, useState, type FormEvent } from "react";

import {
    getAllIssues,
    assignTeam,
    updateIssueStatus
} from "../services/blockchain";

type Issue = {
    id: number;
    issueId: string;
    issueType: string;
    location: string;
    description: string;
    reportDate: string;
    priority: string;
    reportedBy: string;
    assignedTo: string;
    status: number;
};

type Props = {
    onUpdated: () => Promise<void>;
};

function MunicipalManagement({ onUpdated }: Props) {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [teams, setTeams] = useState<Record<number, string>>({});
    const [comments, setComments] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(false);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function loadIssues() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllIssues();
            setIssues(data);

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Impossible de charger les signalements.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadIssues();
    }, []);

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

    function getNextStatusLabel(status: number) {
        const labels: Record<number, string> = {
            1: "Démarrer l'intervention",
            2: "Marquer comme résolu",
            3: "Clôturer le signalement"
        };

        return labels[status] || "";
    }

    async function handleAssign(
        event: FormEvent<HTMLFormElement>,
        id: number
    ) {
        event.preventDefault();

        const team = teams[id]?.trim();
        const comment = comments[id]?.trim() || "Equipe affectee";

        if (!team) {
            setError("Veuillez saisir le nom de l'équipe.");
            return;
        }

        try {
            setProcessingId(id);
            setError("");
            setMessage("");

            await assignTeam(id, team, comment);

            setMessage(`Une équipe a été affectée au signalement ${id}.`);

            await loadIssues();
            await onUpdated();

        } catch (err: any) {
            console.error(err);
            setError(
                err.reason ||
                err.shortMessage ||
                err.message ||
                "Erreur lors de l'affectation."
            );
        } finally {
            setProcessingId(null);
        }
    }

    async function handleStatusUpdate(id: number, status: number) {
        const comment = comments[id]?.trim() || "Mise a jour du statut";

        try {
            setProcessingId(id);
            setError("");
            setMessage("");

            await updateIssueStatus(id, status, comment);

            setMessage(
                `Le statut du signalement ${id} est maintenant : ${getStatusLabel(status)}.`
            );

            await loadIssues();
            await onUpdated();

        } catch (err: any) {
            console.error(err);
            setError(
                err.reason ||
                err.shortMessage ||
                err.message ||
                "Erreur lors de la mise à jour du statut."
            );
        } finally {
            setProcessingId(null);
        }
    }

    return (
        <section className="content-card municipal-card">

            <div className="section-header">
                <div>
                    <h2>Gestion des interventions</h2>
                    <p>
                        Affectation des équipes et suivi des signalements
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={loadIssues}
                    disabled={loading}
                >
                    {loading ? "Chargement..." : "Actualiser"}
                </button>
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

            {issues.length === 0 && !loading && (
                <p className="empty-message">
                    Aucun signalement disponible.
                </p>
            )}

            <div className="municipal-list">

                {issues.map(issue => (
                    <article className="municipal-issue" key={issue.id}>

                        <div className="municipal-issue-header">

                            <div>
                                <h3>{issue.issueId}</h3>
                                <p>{issue.issueType} — {issue.location}</p>
                            </div>

                            <span className={`status status-${issue.status}`}>
                                {getStatusLabel(issue.status)}
                            </span>

                        </div>

                        <p className="issue-description">
                            {issue.description}
                        </p>

                        <div className="issue-information">
                            <span>
                                Priorité : <strong>{issue.priority}</strong>
                            </span>

                            <span>
                                Équipe : <strong>{issue.assignedTo || "Non affectée"}</strong>
                            </span>

                            <span>
                                Date : <strong>{issue.reportDate}</strong>
                            </span>
                        </div>

                        <div className="form-group municipal-comment">
                            <label>Commentaire de l'intervention</label>

                            <textarea
                                rows={2}
                                value={comments[issue.id] || ""}
                                onChange={event =>
                                    setComments(previous => ({
                                        ...previous,
                                        [issue.id]: event.target.value
                                    }))
                                }
                                placeholder="Ajouter un commentaire..."
                            />
                        </div>

                        {issue.status === 0 && (
                            <form
                                className="assignment-form"
                                onSubmit={event => handleAssign(event, issue.id)}
                            >
                                <div className="form-group">
                                    <label>Équipe d'intervention</label>

                                    <input
                                        type="text"
                                        value={teams[issue.id] || ""}
                                        onChange={event =>
                                            setTeams(previous => ({
                                                ...previous,
                                                [issue.id]: event.target.value
                                            }))
                                        }
                                        placeholder="Ex : UrbanTeam01"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={processingId === issue.id}
                                >
                                    {processingId === issue.id
                                        ? "Traitement..."
                                        : "Affecter l'équipe"}
                                </button>
                            </form>
                        )}

                        {issue.status >= 1 && issue.status <= 3 && (
                            <button
                                className="primary-button"
                                disabled={processingId === issue.id}
                                onClick={() =>
                                    handleStatusUpdate(issue.id, issue.status + 1)
                                }
                            >
                                {processingId === issue.id
                                    ? "Traitement..."
                                    : getNextStatusLabel(issue.status)}
                            </button>
                        )}

                        {issue.status === 4 && (
                            <p className="closed-message">
                                Ce signalement est clôturé.
                            </p>
                        )}

                    </article>
                ))}

            </div>

        </section>
    );
}

export default MunicipalManagement;
