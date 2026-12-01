require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const key = process.env.PRIVATE_KEY || process.env.DEPLOYER_KEY;
const accounts = key ? [key.startsWith("0x") ? key : `0x${key}`] : [];

module.exports = {
  solidity: { version: "0.8.39", settings: { evmVersion: "osaka", optimizer: { enabled: true, runs: 200 } } },
  networks: {
    mst: { url: process.env.MST_RPC || "https://mariorpc.mstblockchain.com", chainId: 4646, accounts },
  },
  etherscan: {
    apiKey: { mst: "blockscout" },
    customChains: [{
      network: "mst",
      chainId: 4646,
      urls: { apiURL: "https://mstscan.com/api", browserURL: "https://mstscan.com" },
    }],
  },
  sourcify: { enabled: false },
};
