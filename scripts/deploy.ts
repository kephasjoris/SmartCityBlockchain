
import { network } from "hardhat";

async function main() {
    const connection = await network.connect();
    const ethers = connection.ethers;

    console.log("Deploying UrbanIssueRegistry...");

    const Factory = await ethers.getContractFactory(
        "UrbanIssueRegistry"
    );

    const contract = await Factory.deploy();

    await contract.waitForDeployment();

    const address = await contract.getAddress();

    console.log("-----------------------------------");
    console.log("UrbanIssueRegistry deployed!");
    console.log("Contract address:", address);
    console.log("-----------------------------------");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
