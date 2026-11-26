import {
    BrowserProvider,
    Contract,
    JsonRpcProvider,
    type InterfaceAbi
} from "ethers";

import UrbanIssueRegistryABI from "../abi/UrbanIssueRegistry.json";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const NETWORK_ID = Number(import.meta.env.VITE_NETWORK_ID || 31337);

const ABI = UrbanIssueRegistryABI as unknown as InterfaceAbi;

function checkContractAddress() {
    if (
        !CONTRACT_ADDRESS ||
        CONTRACT_ADDRESS === "COLLE_ICI_ADRESSE_DU_CONTRAT"
    ) {
        throw new Error("Adresse du smart contract non configuree.");
    }
}

export async function connectWallet() {
    if (!window.ethereum) {
        throw new Error("MetaMask n'est pas installe.");
    }

    const provider = new BrowserProvider(window.ethereum);

    const accounts = await provider.send(
        "eth_requestAccounts",
        []
    );

    if (!accounts || accounts.length === 0) {
        throw new Error("Aucun compte MetaMask disponible.");
    }

    const network = await provider.getNetwork();

    if (Number(network.chainId) !== NETWORK_ID) {
        throw new Error(
            "Veuillez selectionner le reseau Hardhat Local (31337)."
        );
    }

    const signer = await provider.getSigner();

    return {
        provider,
        signer,
        address: await signer.getAddress()
    };
}

export async function getReadOnlyContract() {
    checkContractAddress();

    const provider = new JsonRpcProvider(
        "http://127.0.0.1:8545"
    );

    return new Contract(
        CONTRACT_ADDRESS,
        ABI,
        provider
    );
}

export async function getWritableContract() {
    checkContractAddress();

    const connection = await connectWallet();

    const contract = new Contract(
        CONTRACT_ADDRESS,
        ABI,
        connection.signer
    );

    return {
        contract,
        address: connection.address
    };
}

export async function getTotalIssues() {
    const contract = await getReadOnlyContract();

    const total = await contract.totalIssues();

    return Number(total);
}

export async function getIssue(id: number) {
    const contract = await getReadOnlyContract();

    const issue = await contract.getIssue(id);

    return {
        id: Number(issue.id),
        issueId: issue.issueId,
        issueType: issue.issueType,
        location: issue.location,
        description: issue.description,
        reportDate: issue.reportDate,
        priority: issue.priority,
        reportedBy: issue.reportedBy,
        assignedTo: issue.assignedTo,
        status: Number(issue.status),
        creator: issue.creator,
        createdAt: Number(issue.createdAt)
    };
}

export async function getAllIssues() {
    const total = await getTotalIssues();

    const issues = [];

    for (let id = 1; id <= total; id++) {
        const issue = await getIssue(id);
        issues.push(issue);
    }

    return issues;
}

export async function getIssueHistory(id: number) {
    const contract = await getReadOnlyContract();

    const history = await contract.getIssueHistory(id);

    return history.map((entry: any) => ({
        status: Number(entry.status),
        assignedTo: entry.assignedTo,
        comment: entry.comment,
        actor: entry.actor,
        timestamp: Number(entry.timestamp)
    }));
}

export async function createIssue(
    issue: {
        issueId: string;
        issueType: string;
        location: string;
        description: string;
        reportDate: string;
        priority: string;
        reportedBy: string;
    }
) {
    const { contract } = await getWritableContract();

    const transaction = await contract.createIssue(
        issue.issueId,
        issue.issueType,
        issue.location,
        issue.description,
        issue.reportDate,
        issue.priority,
        issue.reportedBy
    );

    return await transaction.wait();
}

export async function assignTeam(
    id: number,
    team: string,
    comment: string
) {
    const { contract } = await getWritableContract();

    const transaction = await contract.assignTeam(
        id,
        team,
        comment
    );

    return await transaction.wait();
}

export async function updateIssueStatus(
    id: number,
    status: number,
    comment: string
) {
    const { contract } = await getWritableContract();

    const transaction = await contract.updateStatus(
        id,
        status,
        comment
    );

    return await transaction.wait();
}
