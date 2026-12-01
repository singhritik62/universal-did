import http from "node:http";
import { Resolver } from "did-resolver";
import { getResolver } from "ethr-did-resolver";

const PORT = Number(process.env.PORT || 8080);

const NETWORKS = {
  mainnet: {
    prefix: "did:mst:",
    ethrName: "mst",
    chainId: Number(process.env.MST_CHAIN_ID || 4646),
    rpcUrl: process.env.MST_RPC || "https://mariorpc.mstblockchain.com",
    registry: process.env.MST_DID_REGISTRY || "0x6381AFDbe28D591559E404ccA3e94CAfeeC81299",
  },
  testnet: {
    prefix: "did:mst:testnet:",
    ethrName: "msttestnet",
    chainId: Number(process.env.MST_TESTNET_CHAIN_ID || 91562037),
    rpcUrl: process.env.MST_TESTNET_RPC || "https://testnetrpc.mstblockchain.com",
    registry: process.env.MST_TESTNET_DID_REGISTRY || "0xCdceF2336831C45202dCd739BDcF3D0661E342c7",
  },
};

const ethr = new Resolver(getResolver({
  networks: Object.values(NETWORKS).map((n) => ({ name: n.ethrName, chainId: n.chainId, rpcUrl: n.rpcUrl, registry: n.registry })),
}));

const DID_MST = /^did:mst:(?:(testnet|mainnet):)?(0x[0-9a-fA-F]{40}|0x[0-9a-fA-F]{66})$/;

function invalid(did) {
  return { didDocument: null, didDocumentMetadata: {}, didResolutionMetadata: { error: "invalidDid", message: `Not a valid did:mst identifier: ${did}` } };
}

export async function resolveMst(did) {
  const m = DID_MST.exec(did);
  if (!m) return invalid(did);
  const net = NETWORKS[m[1] || "mainnet"];
  const result = await ethr.resolve(`did:ethr:${net.ethrName}:${m[2]}`);
  const outPrefix = m[1] === "mainnet" ? "did:mst:mainnet:" : net.prefix;
  const out = JSON.parse(JSON.stringify(result).replaceAll(`did:ethr:${net.ethrName}:`, outPrefix));
  out.didResolutionMetadata = { ...out.didResolutionMetadata, contentType: "application/did+ld+json", method: "mst", network: m[1] || "mainnet" };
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
