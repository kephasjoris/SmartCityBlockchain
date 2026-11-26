
import { describe, it, beforeEach } from "mocha";
import assert from "node:assert/strict";
import { network } from "hardhat";

describe("UrbanIssueRegistry", function () {

    let ethers: any;
    let owner: any;
    let citizen: any;
    let other: any;
    let contract: any;

    async function createTestIssue() {
        return await contract.connect(citizen).createIssue(
            "CITY-2026-001",
            "StreetLight",
            "Avenue Mohammed V",
            "Streetlight not working",
            "2026-11-19",
            "High",
            "Citizen01"
        );
    }

    beforeEach(async function () {
        const connection = await network.connect();
        ethers = connection.ethers;

        [owner, citizen, other] = await ethers.getSigners();

        const Factory = await ethers.getContractFactory(
            "UrbanIssueRegistry"
        );

        contract = await Factory.deploy();
        await contract.waitForDeployment();
    });

    it("Should deploy the contract with the correct owner", async function () {
        assert.equal(
            await contract.owner(),
            owner.address
        );
    });

    it("Should create a new urban issue", async function () {
        await createTestIssue();

        const issue = await contract.getIssue(1);

        assert.equal(issue.issueId, "CITY-2026-001");
        assert.equal(issue.issueType, "StreetLight");
        assert.equal(issue.location, "Avenue Mohammed V");
        assert.equal(issue.priority, "High");
        assert.equal(issue.status, 0n);
        assert.equal(issue.creator, citizen.address);
    });

    it("Should increment the total number of issues", async function () {
        await createTestIssue();

        assert.equal(await contract.totalIssues(), 1n);
    });

    it("Should reject duplicate issue IDs", async function () {
        await createTestIssue();

        await assert.rejects(
            createTestIssue()
        );
    });

    it("Should reject an empty issue description", async function () {
        await assert.rejects(
            contract.connect(citizen).createIssue(
                "CITY-2026-002",
                "StreetLight",
                "Avenue Mohammed V",
                "",
                "2026-11-19",
                "High",
                "Citizen01"
            )
        );
    });

    it("Should assign an intervention team", async function () {
        await createTestIssue();

        await contract.assignTeam(
            1,
            "UrbanTeam01",
            "Team assigned"
        );

        const issue = await contract.getIssue(1);

        assert.equal(issue.assignedTo, "UrbanTeam01");
        assert.equal(issue.status, 1n);
    });

    it("Should prevent unauthorized team assignment", async function () {
        await createTestIssue();

        await assert.rejects(
            contract.connect(other).assignTeam(
                1,
                "UrbanTeam02",
                "Unauthorized assignment"
            )
        );
    });

    it("Should update the issue status correctly", async function () {
        await createTestIssue();

        await contract.assignTeam(
            1,
            "UrbanTeam01",
            "Team assigned"
        );

        await contract.updateStatus(
            1,
            2,
            "Work started"
        );

        const issue = await contract.getIssue(1);

        assert.equal(issue.status, 2n);
    });

    it("Should reject an invalid status transition", async function () {
        await createTestIssue();

        await contract.assignTeam(
            1,
            "UrbanTeam01",
            "Team assigned"
        );

        await assert.rejects(
            contract.updateStatus(
                1,
                3,
                "Invalid transition"
            )
        );
    });

    it("Should preserve the complete issue history", async function () {
        await createTestIssue();

        await contract.assignTeam(
            1,
            "UrbanTeam01",
            "Team assigned"
        );

        await contract.updateStatus(
            1,
            2,
            "Work started"
        );

        await contract.updateStatus(
            1,
            3,
            "Problem resolved"
        );

        const history = await contract.getIssueHistory(1);

        assert.equal(history.length, 4);
        assert.equal(history[0].status, 0n);
        assert.equal(history[1].status, 1n);
        assert.equal(history[2].status, 2n);
        assert.equal(history[3].status, 3n);

        assert.equal(
            history[3].comment,
            "Problem resolved"
        );
    });

    it("Should retrieve an issue using its external ID", async function () {
        await createTestIssue();

        const id = await contract.getIssueIdByExternalId(
            "CITY-2026-001"
        );

        assert.equal(id, 1n);
    });

    it("Should reject an unknown issue", async function () {
        await assert.rejects(
            contract.getIssue(999)
        );
    });

});

