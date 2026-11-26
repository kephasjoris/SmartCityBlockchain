
import { useEffect, useState } from "react";
import { getAllIssues } from "../services/blockchain";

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

function Issues() {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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

    function getStatusClass(status: number) {
        const classes: Record<number, string> = {
            0: "reported",
            1: "assigned",
            2: "inprogress",
            3: "resolved",
            4: "closed"
        };

        return classes[status] || "";
    }

    const filteredIssues = issues.filter(issue => {
        const text = [
            issue.issueId,
            issue.issueType,
            issue.location,
            issue.description
        ].join(" ").toLowerCase();

        const matchesSearch = text.includes(search.toLowerCase());
        const matchesStatus =
            statusFilter === "all" ||
            issue.status === Number(statusFilter);
        const matchesPriority =
            priorityFilter === "all" ||
            issue.priority.toLowerCase() === priorityFilter.toLowerCase();

        return matchesSearch && matchesStatus && matchesPriority;
    });

    return (
        <section className="content-card issues-card">

            <div className="section-header">
                <div>
                    <h2>Consultation des signalements</h2>
                    <p>
                        Liste publique des problèmes urbains enregistrés
                        sur la blockchain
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

            <div className="issues-filters">

                <input
                    type="text"
                    placeholder="Rechercher par identifiant, type ou localisation..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={event => setStatusFilter(event.target.value)}
                >
                    <option value="all">Tous les statuts</option>
                    <option value="0">Signalé</option>
                    <option value="1">Affecté</option>
                    <option value="2">En cours</option>
                    <option value="3">Résolu</option>
                    <option value="4">Clôturé</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={event => setPriorityFilter(event.target.value)}
                >
                    <option value="all">Toutes les priorités</option>
                    <option value="High">Haute</option>
                    <option value="Medium">Moyenne</option>
                    <option value="Low">Basse</option>
                </select>

            </div>

            <div className="issues-summary">
                <strong>{filteredIssues.length}</strong>
                <span>signalement(s) trouvé(s)</span>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Identifiant</th>
                            <th>Type</th>
                            <th>Localisation</th>
                            <th>Description</th>
                            <th>Priorité</th>
                            <th>Équipe</th>
                            <th>Statut</th>
                            <th>Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredIssues.map(issue => (
                            <tr key={issue.id}>
                                <td className="issue-id">
                                    {issue.issueId}
                                </td>

                                <td>{issue.issueType}</td>

                                <td>{issue.location}</td>

                                <td className="issue-description-cell">
                                    {issue.description}
                                </td>

                                <td>
                                    <span className={`priority ${issue.priority.toLowerCase()}`}>
                                        {issue.priority === "High"
                                            ? "Haute"
                                            : issue.priority === "Medium"
                                                ? "Moyenne"
                                                : issue.priority === "Low"
                                                    ? "Basse"
                                                    : issue.priority}
                                    </span>
                                </td>

                                <td>{issue.assignedTo || "Non affectée"}</td>

                                <td>
                                    <span className={`status ${getStatusClass(issue.status)}`}>
                                        {getStatusLabel(issue.status)}
                                    </span>
                                </td>

                                <td>{issue.reportDate}</td>
                            </tr>
                        ))}

                        {!loading && filteredIssues.length === 0 && (
                            <tr>
                                <td colSpan={8} className="empty-table">
                                    Aucun signalement correspondant.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="table-footer">
                Les informations affichées proviennent du smart contract.
            </div>

        </section>
    );
}

export default Issues;
