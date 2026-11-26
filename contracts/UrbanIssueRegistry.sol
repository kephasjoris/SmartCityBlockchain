
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract UrbanIssueRegistry {

    address public owner;

    uint256 public nextIssueId = 1;

    enum Status {
        Reported,
        Assigned,
        InProgress,
        Resolved,
        Closed
    }

    struct Issue {
        uint256 id;
        string issueId;
        string issueType;
        string location;
        string description;
        string reportDate;
        string priority;
        string reportedBy;
        string assignedTo;
        Status status;
        address creator;
        uint256 createdAt;
    }

    struct History {
        Status status;
        string assignedTo;
        string comment;
        address actor;
        uint256 timestamp;
    }

    mapping(uint256 => Issue) private issues;
    mapping(bytes32 => bool) public issueIdExists;
    mapping(uint256 => History[]) private issueHistory;

    event IssueCreated(
        uint256 indexed id,
        string issueId,
        address indexed creator
    );

    event TeamAssigned(
        uint256 indexed id,
        string team,
        address indexed administrator
    );

    event StatusUpdated(
        uint256 indexed id,
        Status status,
        address indexed administrator
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Access denied");
        _;
    }

    modifier issueExists(uint256 id) {
        require(id > 0 && id < nextIssueId, "Issue not found");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function createIssue(
        string memory externalId,
        string memory issueType,
        string memory location,
        string memory description,
        string memory reportDate,
        string memory priority,
        string memory reportedBy
    ) public returns (uint256) {

        require(bytes(externalId).length > 0, "Empty issue ID");
        require(bytes(issueType).length > 0, "Empty issue type");
        require(bytes(location).length > 0, "Empty location");
        require(bytes(description).length > 0, "Empty description");
        require(bytes(reportDate).length > 0, "Empty report date");
        require(bytes(priority).length > 0, "Empty priority");
        require(bytes(reportedBy).length > 0, "Empty reporter");

        bytes32 idHash = keccak256(bytes(externalId));

        require(!issueIdExists[idHash], "Issue ID already exists");

        uint256 id = nextIssueId++;

        issueIdExists[idHash] = true;

        issues[id] = Issue({
            id: id,
            issueId: externalId,
            issueType: issueType,
            location: location,
            description: description,
            reportDate: reportDate,
            priority: priority,
            reportedBy: reportedBy,
            assignedTo: "",
            status: Status.Reported,
            creator: msg.sender,
            createdAt: block.timestamp
        });

        issueHistory[id].push(
            History({
                status: Status.Reported,
                assignedTo: "",
                comment: "Issue reported",
                actor: msg.sender,
                timestamp: block.timestamp
            })
        );

        emit IssueCreated(id, externalId, msg.sender);

        return id;
    }

    function assignTeam(
        uint256 id,
        string memory team,
        string memory comment
    ) public onlyOwner issueExists(id) {

        require(bytes(team).length > 0, "Empty team");
        require(
            issues[id].status == Status.Reported,
            "Invalid status for assignment"
        );

        issues[id].assignedTo = team;
        issues[id].status = Status.Assigned;

        issueHistory[id].push(
            History({
                status: Status.Assigned,
                assignedTo: team,
                comment: comment,
                actor: msg.sender,
                timestamp: block.timestamp
            })
        );

        emit TeamAssigned(id, team, msg.sender);
        emit StatusUpdated(id, Status.Assigned, msg.sender);
    }

    function updateStatus(
        uint256 id,
        Status newStatus,
        string memory comment
    ) public onlyOwner issueExists(id) {

        Status currentStatus = issues[id].status;

        require(
            uint256(newStatus) == uint256(currentStatus) + 1,
            "Invalid status transition"
        );

        require(
            bytes(issues[id].assignedTo).length > 0,
            "No team assigned"
        );

        issues[id].status = newStatus;

        issueHistory[id].push(
            History({
                status: newStatus,
                assignedTo: issues[id].assignedTo,
                comment: comment,
                actor: msg.sender,
                timestamp: block.timestamp
            })
        );

        emit StatusUpdated(id, newStatus, msg.sender);
    }

    function getIssue(
        uint256 id
    ) public view issueExists(id) returns (Issue memory) {
        return issues[id];
    }

    function getIssueHistory(
        uint256 id
    ) public view issueExists(id) returns (History[] memory) {
        return issueHistory[id];
    }

    function getIssueIdByExternalId(
        string memory externalId
    ) public view returns (uint256) {

        bytes32 idHash = keccak256(bytes(externalId));

        require(issueIdExists[idHash], "Issue ID not found");

        for (uint256 i = 1; i < nextIssueId; i++) {
            if (
                keccak256(bytes(issues[i].issueId)) == idHash
            ) {
                return i;
            }
        }

        revert("Issue ID not found");
    }

    function totalIssues() public view returns (uint256) {
        return nextIssueId - 1;
    }
}
