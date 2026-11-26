# SmartCityBlockchain

## Système décentralisé de gestion des signalements urbains

## 1. Présentation du projet

**SmartCityBlockchain** est une application décentralisée destinée à améliorer la gestion des problèmes urbains dans une ville intelligente (*Smart City*).

Elle permet aux citoyens de signaler des problèmes liés aux infrastructures urbaines, tels que les pannes d'éclairage public, les dégradations de routes ou les problèmes de voirie.

Grâce à la technologie Blockchain, les signalements et les différentes opérations effectuées sur ceux-ci sont enregistrés de manière transparente, traçable et immuable.

Le projet propose également une interface destinée aux responsables municipaux afin de gérer les signalements, d'affecter des équipes d'intervention et de suivre l'évolution des interventions.

## 2. Objectifs du projet

Les principaux objectifs sont :

- Permettre aux citoyens de créer des signalements urbains.
- Enregistrer les signalements sur une Blockchain.
- Garantir la traçabilité des opérations.
- Permettre aux responsables municipaux d'affecter des équipes.
- Suivre l'évolution des signalements.
- Consulter l'historique des modifications.
- Importer plusieurs signalements depuis un fichier Excel ou CSV.

## 3. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Solidity | Développement du contrat intelligent |
| Hardhat 3 | Compilation, tests et déploiement |
| React | Développement de l'interface utilisateur |
| TypeScript | Typage et structuration du code frontend |
| Vite | Serveur de développement frontend |
| Ethers.js | Communication avec la Blockchain |
| MetaMask | Connexion au portefeuille Blockchain |
| Excel / CSV | Importation de signalements |
| SheetJS (xlsx) | Lecture des fichiers Excel |

## 4. Architecture du projet

Le projet est organisé autour de deux parties principales :

- **Backend Blockchain :** contrat intelligent Solidity qui gère les signalements et leur historique.
- **Frontend :** application React permettant aux utilisateurs d'interagir avec le contrat intelligent.

Structure générale :

```text
SmartCityBlockchain/
│
├── contracts/
│   └── UrbanIssueRegistry.sol
│
├── scripts/
│   └── deploy.ts
│
├── test/
│
├── artifacts/
│
├── frontend/
│   ├── src/
│   │   ├── abi/
│   │   │   └── UrbanIssueRegistry.json
│   │   │
│   │   ├── pages/
│   │   │   ├── NewIssue.tsx
│   │   │   ├── Issues.tsx
│   │   │   ├── MunicipalManagement.tsx
│   │   │   ├── History.tsx
│   │   │   └── ImportIssues.tsx
│   │   │
│   │   ├── services/
│   │   │   └── blockchain.ts
│   │   │
│   │   ├── App.tsx
│   │   └── App.css
│   │
│   ├── .env
│   ├── package.json
│   └── vite.config.ts
│
├── hardhat.config.ts
├── package.json
└── README.md
```

*Remarque : cette structure présente les principaux fichiers du projet. Certains fichiers de configuration ou composants complémentaires peuvent également être présents.*

## 5. Fonctionnalités principales

### 5.1. Création d'un signalement

Un citoyen peut créer un signalement en renseignant les informations suivantes :

- Identifiant du signalement.
- Type de problème.
- Localisation.
- Description.
- Date du signalement.
- Priorité.
- Identifiant du déclarant.

Chaque signalement est enregistré sur la Blockchain et reçoit automatiquement le statut initial **Reported**.

### 5.2. Consultation des signalements

L'application permet de consulter les signalements enregistrés et leurs informations principales.

### 5.3. Gestion municipale

Le responsable municipal peut :

- Consulter les signalements.
- Affecter une équipe d'intervention.
- Faire évoluer le statut d'un signalement.
- Ajouter un commentaire lors des opérations.

### 5.4. Suivi des statuts

Le cycle de vie d'un signalement est organisé en cinq états :

| Valeur | Statut | Signification |
|---|---|---|
| 0 | Reported | Signalement créé |
| 1 | Assigned | Équipe affectée |
| 2 | InProgress | Intervention en cours |
| 3 | Resolved | Problème résolu |
| 4 | Closed | Signalement clôturé |

Les transitions sont effectuées dans l'ordre prévu par le contrat intelligent.

### 5.5. Historique

Chaque création, affectation ou modification de statut est enregistrée dans l'historique du signalement.

Les informations conservées comprennent notamment :

- Le statut.
- L'équipe affectée.
- Le commentaire.
- L'adresse Blockchain de l'acteur.
- La date de l'opération.

### 5.6. Importation Excel / CSV

L'application permet d'importer plusieurs signalements depuis un fichier Excel ou CSV.

Les colonnes attendues sont :

```text
issueId
issueType
location
description
reportDate
priority
reportedBy
assignedTo
status
```

Les signalements importés sont créés sur la Blockchain avec leur statut initial **Reported**. L'affectation d'une équipe et les changements de statut sont ensuite effectués depuis l'interface de gestion municipale.

## 6. Contrat intelligent

Le contrat principal est :

`UrbanIssueRegistry.sol`

Il contient les principales fonctions suivantes :

| Fonction | Description |
|---|---|
| `createIssue()` | Créer un signalement |
| `assignTeam()` | Affecter une équipe |
| `updateStatus()` | Modifier le statut |
| `getIssue()` | Consulter un signalement |
| `getIssueHistory()` | Consulter son historique |
| `getIssueIdByExternalId()` | Retrouver l'identifiant interne |
| `totalIssues()` | Obtenir le nombre de signalements |

Le contrat utilise également des événements pour signaler les opérations importantes :

- `IssueCreated`
- `TeamAssigned`
- `StatusUpdated`

Les opérations de gestion sont protégées par un contrôle d'accès : seul le propriétaire du contrat peut affecter une équipe ou modifier le statut.

## 7. Installation et configuration

### 7.1. Prérequis

Avant de commencer, installer :

- Node.js et npm.
- MetaMask.
- Visual Studio Code (recommandé).

### 7.2. Installation des dépendances Blockchain

Depuis le dossier racine du projet :

```powershell
npm install
```

### 7.3. Compilation du contrat intelligent

```powershell
npx hardhat compile
```

Cette commande compile le contrat Solidity et génère les artefacts nécessaires.

### 7.4. Démarrage de la Blockchain locale

Dans un premier terminal :

```powershell
npx hardhat node
```

Hardhat démarre un réseau Blockchain local à l'adresse :

```text
http://127.0.0.1:8545
```

Le réseau utilise le Chain ID :

```text
31337
```

**Important :** conserver ce terminal ouvert pendant toute l'utilisation de l'application.

### 7.5. Déploiement du contrat

Dans un deuxième terminal, depuis la racine du projet :

```powershell
npx hardhat run scripts/deploy.ts --network localhost
```

Le déploiement effectué pendant le développement a notamment produit l'adresse suivante :

```text
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Cette adresse correspond au déploiement local réalisé pendant le développement. Elle peut changer après le redémarrage du réseau et un nouveau déploiement.

### 7.6. Configuration de MetaMask

Ajouter un réseau personnalisé dans MetaMask avec les paramètres suivants :

| Paramètre | Valeur |
|---|---|
| Nom du réseau | Hardhat Local |
| URL RPC | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Symbole | ETH |

Importer ensuite un compte fourni par Hardhat.

Pour les opérations administratives, utiliser le compte qui a déployé le contrat, car il en est le propriétaire.

**Attention :** les ETH fournis par Hardhat sont des fonds fictifs destinés aux tests locaux. Ils n'ont aucune valeur réelle.

### 7.7. Configuration du frontend

Dans le dossier `frontend`, créer un fichier `.env` :

```env
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
VITE_NETWORK_ID=31337
```

Remplacer l'adresse du contrat si un nouveau déploiement a été effectué.

Vérifier que l'ABI du contrat est disponible ici :

```text
frontend/src/abi/UrbanIssueRegistry.json
```

Pour générer le fichier ABI à partir de l'artefact Hardhat, exécuter depuis la racine :

```powershell
node -e "const a=require('./artifacts/contracts/UrbanIssueRegistry.sol/UrbanIssueRegistry.json'); require('fs').writeFileSync('./frontend/src/abi/UrbanIssueRegistry.json', JSON.stringify(a.abi, null, 2))"
```

### 7.8. Installation des dépendances frontend

```powershell
cd frontend
npm install
```

### 7.9. Démarrage de l'application

Toujours depuis le dossier `frontend` :

```powershell
npm run dev
```

Ouvrir ensuite l'adresse affichée par Vite dans le terminal, généralement :

```text
http://localhost:5173
```

## 8. Scénario de test

Un scénario de démonstration peut être réalisé avec le signalement suivant :

| Champ | Valeur |
|---|---|
| Identifiant | CITY-2026-101 |
| Type | StreetLight |
| Localisation | Avenue Mohammed V, Tanger |
| Description | Panne de plusieurs lampadaires sur une partie de l'avenue, provoquant une faible visibilité pendant la nuit. |
| Date | 2026-11-20 |
| Priorité | High |
| Déclarant | Citizen01 |
| Statut initial | Reported |

### Étapes de démonstration

1. Démarrer le réseau Blockchain local.
2. Déployer le contrat intelligent.
3. Lancer le frontend.
4. Connecter MetaMask au réseau Hardhat Local.
5. Créer le signalement `CITY-2026-101`.
6. Vérifier sa présence dans la liste des signalements.
7. Affecter une équipe, par exemple `UrbanTeam01`.
8. Passer le statut à `InProgress`.
9. Passer le statut à `Resolved`.
10. Clôturer le signalement avec le statut `Closed`.
11. Consulter l'historique pour vérifier les différentes opérations.

Chaque opération nécessitant une transaction doit être confirmée dans MetaMask.

## 9. Sécurité et limites

Le projet est conçu comme une démonstration académique sur un réseau Blockchain local.

Quelques précautions :

- Les fonctions administratives sont réservées au propriétaire du contrat.
- Les transactions doivent être confirmées par le portefeuille connecté.
- Les données enregistrées sur la Blockchain sont publiques sur le réseau concerné.
- Les données déjà enregistrées sur une Blockchain ne peuvent pas être supprimées comme dans une base de données classique.
- Le réseau Hardhat Local est destiné aux tests et non à une utilisation en production.
- Les clés privées des comptes de test ne doivent jamais être utilisées sur un réseau réel.

## 10. Perspectives d'amélioration

Plusieurs évolutions sont envisageables :

- Déploiement sur un réseau de test public, comme Sepolia.
- Mise en place de rôles distincts pour les citoyens et les responsables municipaux.
- Ajout d'une authentification.
- Ajout d'une carte interactive pour localiser les signalements.
- Ajout de notifications lors des changements de statut.
- Stockage décentralisé des pièces jointes avec IPFS.
- Développement d'un tableau de bord statistique pour les autorités municipales.

## 11. Conclusion

SmartCityBlockchain propose une solution décentralisée pour la gestion et le suivi des problèmes urbains.

L'utilisation d'un contrat intelligent permet d'assurer la traçabilité des signalements, des affectations et des interventions. L'application associe ainsi les technologies Blockchain et Web pour proposer un outil de gestion adapté au contexte des villes intelligentes.

---

**Projet académique : Smart City & Blockchain**  
**Réseau de développement : Hardhat Local**  
**Contrat intelligent : UrbanIssueRegistry**