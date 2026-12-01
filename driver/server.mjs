import http from "node:http";
import { Resolver } from "did-resolver";
import { getResolver } from "ethr-did-resolver";

const PORT = Number(process.env.PORT || 8080);
const RPC = process.env.MST_RPC || "https://mariorpc.mstblockchain.com";
const CHAIN_ID = Number(process.env.MST_CHAIN_ID || 4646);
const REGISTRY = process.env.MST_DID_REGISTRY;
if (!REGISTRY) { console.error("MST_DID_REGISTRY is required"); process.exit(1); }

const ethr = new Resolver(getResolver({
  networks: [{ name: "mst", chainId: CHAIN_ID, rpcUrl: RPC, registry: REGISTRY }],
}));

const DID_MST = /^did:mst:(0x[0-9a-fA-F]{40}|0x[0-9a-fA-F]{66})$/;

export async function resolveMst(did) {
  const m = DID_MST.exec(did);
  if (!m) {
    return { didDocument: null, didDocumentMetadata: {}, didResolutionMetadata: { error: "invalidDid", message: `Not a valid did:mst identifier: ${did}` } };
  }
  const result = await ethr.resolve(`did:ethr:mst:${m[1]}`);
  const json = JSON.stringify(result).replaceAll("did:ethr:mst:", "did:mst:");
  const out = JSON.parse(json);
  out.didResolutionMetadata = { ...out.didResolutionMetadata, contentType: "application/did+ld+json", method: "mst" };
  return out;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/health") { res.writeHead(200).end("ok"); return; }
    const prefix = "/1.0/identifiers/";
    if (req.method !== "GET" || !url.pathname.startsWith(prefix)) { res.writeHead(404).end(); return; }

    const did = decodeURIComponent(url.pathname.slice(prefix.length));
    const result = await resolveMst(did);
    const err = result.didResolutionMetadata.error;
    const status = !err ? 200 : err === "invalidDid" ? 400 : err === "notFound" ? 404 : 500;
    res.writeHead(status, { "Content-Type": 'application/ld+json;profile="https://w3id.org/did-resolution"' });
    res.end(JSON.stringify(result, null, 2));
  } catch (e) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ didResolutionMetadata: { error: "internalError", message: e.message } }));
  }
});

server.listen(PORT, () => console.log(`did:mst driver listening on :${PORT}`));
