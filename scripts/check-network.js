const { JsonRpcProvider } = require("ethers");

(async () => {
  const p = new JsonRpcProvider(process.env.MST_RPC || "https://mariorpc.mstblockchain.com");
  const net = await p.getNetwork();
  console.log("chainId:", net.chainId.toString(), "block:", await p.getBlockNumber());
})().catch((e) => { console.error(e.message); process.exit(1); });
