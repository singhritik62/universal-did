import fs from "fs";
import { Resolver } from "did-resolver";
import { getResolver } from "ethr-did-resolver";

const registry = process.env.MST_DID_REGISTRY
  || (fs.existsSync("deployments.json") && JSON.parse(fs.readFileSync("deployments.json", "utf8")).EthereumDIDRegistry);
if (!registry) throw new Error("No registry address: run `npm run deploy` first or set MST_DID_REGISTRY");

export const resolver = new Resolver(getResolver({
  networks: [{ name: "mst", chainId: 4646, rpcUrl: "https://mariorpc.mstblockchain.com", registry }],
}));

const did = process.argv[2];
if (!did) { console.error("Pass a DID, e.g. did:ethr:mst:0x..."); process.exit(1); }
console.log(JSON.stringify(await resolver.resolve(did), null, 2));
