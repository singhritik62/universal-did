const fs = require("fs");
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) throw new Error("No deployer key. Set PRIVATE_KEY in .env");
  const bal = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Deployer: ${deployer.address}  balance: ${hre.ethers.formatEther(bal)} MSTC`);
  if (bal === 0n) throw new Error("Deployer has 0 MSTC; fund it for gas first.");

  const registry = await hre.ethers.deployContract("EthereumDIDRegistry");
  await registry.waitForDeployment();
  const address = await registry.getAddress();
  const tx = registry.deploymentTransaction();
  console.log(`EthereumDIDRegistry deployed: ${address}  (tx ${tx.hash})`);
  console.log(`Explorer: https://mstscan.com/address/${address}`);

  fs.writeFileSync("deployments.json", JSON.stringify({
    network: "mst", chainId: 4646, EthereumDIDRegistry: address, tx: tx.hash, deployedAt: new Date().toISOString(),
  }, null, 2));
  console.log(`Saved to deployments.json. Verify with: npm run verify -- ${address}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
