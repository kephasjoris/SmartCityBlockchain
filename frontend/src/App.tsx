
import { useEffect, useState } from "react";
import "./App.css";

import {
    connectWallet,
    getAllIssues
} from "./services/blockchain";

import NewIssue from "./pages/NewIssue";
import MunicipalManagement from "./pages/MunicipalManagement";
import History from "./pages/History";
import Issues from "./pages/Issues";
import ImportIssues from "./pages/ImportIssues";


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
    creator: string;
    createdAt: number;
};

function App() {

    // ETATS DE L'APPLICATION

    const [issues, setIssues] = useState<Issue[]>([]);
    const [walletAddress, setWalletAddress] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [activePage, setActivePage] = useState("Dashboard");

    // CHARGEMENT DES SIGNALEMENTS DEPUIS LA BLOCKCHAIN

    async function loadIssues() {
        try {
            setLoading(true);
            setError("");

            const data = await getAllIssues();

            setIssues(data);

        } catch (err: any) {
            console.error(err);

            setError(
                err.message || "Impossible de charger les signalements."
            );

        } finally {
            setLoading(false);
        }
    }

    // CONNEXION METAMASK

    async function handleConnectWallet() {
        try {
            setError("");

            const connection = await connectWallet();

            setWalletAddress(connection.address);

            await loadIssues();

        } catch (err: any) {
            console.error(err);

            setError(
                err.message || "Erreur lors de la connexion MetaMask."
            );
        }
    }

    // CHARGEMENT INITIAL

    useEffect(() => {
        loadIssues();
    }, []);

    // STATISTIQUES

    const total = issues.length;

    const reported = issues.filter(
        issue => issue.status === 0
    ).length;

    const inProgress = issues.filter(
        issue => issue.status === 2
    ).length;

    const resolved = issues.filter(
        issue => issue.status === 3
    ).length;

    const showNewIssue = activePage === "Nouveau signalement";

    // TRADUCTION DES STATUTS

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

    // TRADUCTION DES PRIORITES

    function getPriorityLabel(priority: string) {
        const labels: Record<string, string> = {
            High: "Haute",
            Medium: "Moyenne",
            Low: "Basse"
        };

        return labels[priority] || priority;
    }

    function getPriorityClass(priority: string) {
        return priority.toLowerCase();
    }

    // INTERFACE

    return (
        <div className="app-container">

            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">SC</div>

                    <div>
                        <h2>SmartCity</h2>
                        <span>Blockchain Platform</span>
                    </div>
                </div>

                <div className="menu-title">
                    MENU PRINCIPAL
                </div>

                <nav>
                    {[
                        "Dashboard",
                        "Signalements",
                        "Nouveau signalement",
                        "Gestion municipale",
                        "Import Excel / CSV",
                        "Historique"
                    ].map(item => (
                        <button
                            key={item}
                            className={
                                activePage === item
                                    ? "nav-item active"
                                    : "nav-item"
                            }
                            onClick={() => setActivePage(item)}
                        >
                            <span className="nav-dot"></span>
                            {item}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">

                    <div className="blockchain-status">
                        <span className="status-indicator"></span>

                        <div>
                            <strong>Blockchain</strong>
                            <small>Hardhat Local</small>
                        </div>
                    </div>

                    <p>SmartCity Platform v1.0</p>

                </div>

            </aside>

            <main className="main-content">

                <header className="topbar">

                    <div>
                        <h1>{activePage}</h1>

                        <p>
                            Plateforme décentralisée de gestion urbaine
                        </p>
                    </div>

                    <div className="wallet-area">

                        <span className="network-label">
                            Hardhat Local
                        </span>

                        <button
                            className="wallet-button"
                            onClick={handleConnectWallet}
                        >
                            {walletAddress
                                ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
                                : "Connecter MetaMask"}
                        </button>

                    </div>

                </header>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <section className="welcome-section">

                    <div>
                        <h2>Bienvenue sur SmartCity</h2>

                        <p>
                            Suivez et gérez les problèmes rencontrés
                            dans les espaces publics.
                        </p>
                    </div>

                    <div className="welcome-icon">
                        🏙️
                    </div>

                </section>

                <section className="stats-grid">

                    <div className="stat-card">

                        <div className="stat-heading">
                            Total signalements
                            <span>▤</span>
                        </div>

                        <strong>{total}</strong>

                        <small>
                            Enregistrés sur la blockchain
                        </small>

                    </div>

                    <div className="stat-card">

                        <div className="stat-heading">
                            Nouveaux
                            <span>◷</span>
                        </div>

                        <strong>{reported}</strong>

                        <small>
                            En attente d'affectation
                        </small>

                    </div>

                    <div className="stat-card">

                        <div className="stat-heading">
                            En intervention
                            <span>⚙</span>
                        </div>

                        <strong>{inProgress}</strong>

                        <small>
                            Interventions en cours
                        </small>

                    </div>

                    <div className="stat-card">

                        <div className="stat-heading">
                            Résolus
                            <span>✓</span>
                        </div>

                        <strong>{resolved}</strong>

                        <small>
                            Problèmes résolus
                        </small>

                    </div>

                </section>

                {activePage === "Dashboard" && (
                    <section className="content-card">

                        <div className="section-header">

                            <div>
                                <h2>Derniers signalements</h2>

                                <p>
                                    Données récupérées depuis la blockchain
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

                        <div className="table-container">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Identifiant</th>
                                        <th>Type</th>
                                        <th>Localisation</th>
                                        <th>Priorité</th>
                                        <th>Équipe</th>
                                        <th>Statut</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {issues.map(issue => (
                                        <tr key={issue.id}>

                                            <td className="issue-id">
                                                {issue.issueId}
                                            </td>

                                            <td>
                                                {issue.issueType}
                                            </td>

                                            <td>
                                                {issue.location}
                                            </td>

                                            <td>
                                                <span
                                                    className={`priority ${getPriorityClass(issue.priority)}`}
                                                >
                                                    {getPriorityLabel(issue.priority)}
                                                </span>
                                            </td>

                                            <td>
                                                {issue.assignedTo || "-"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`status ${getStatusClass(issue.status)}`}
                                                >
                                                    {getStatusLabel(issue.status)}
                                                </span>
                                            </td>

                                            <td>
                                                {issue.reportDate}
                                            </td>

                                        </tr>
                                    ))}

                                    {!loading && issues.length === 0 && (
                                        <tr>
                                            <td colSpan={7}>
                                                Aucun signalement enregistré.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>

                        <div className="table-footer">
                            {loading
                                ? "Chargement des données..."
                                : `${total} signalement(s) enregistré(s) sur la blockchain`}
                        </div>

                    </section>
                )}

                {showNewIssue && (
                    <NewIssue onCreated={loadIssues} />
                )}
                
                {activePage === "Gestion municipale" && (
                    <MunicipalManagement onUpdated={loadIssues} />
                )}

                {activePage === "Historique" && (
                    <History />
                )}

                {activePage === "Signalements" && (
                    <Issues />
                )}

                {activePage === "Import Excel / CSV" && (
                    <ImportIssues />
                )}

                <footer className="footer">

                    SmartCity Blockchain © 2026

                    <span>
                        Traçabilité · Transparence · Innovation
                    </span>

                </footer>

            </main>

        </div>
    );
}

export default App;
