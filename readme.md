# universal-did

`did:ethr` DIDs on **MST Mainnet**, backed by an ERC-1056 `EthereumDIDRegistry` contract deployed with Hardhat.

## MST Mainnet

| Chain ID | Currency | Block gas limit |
|---|---|---|
| 4646 (`0x1226`) | MSTC | 30,000,000 |

- **Explorer:** [mstscan](https://mstscan.com) (Blockscout)
- **RPC (HTTPS):** `https://mariorpc.mstblockchain.com`, `https://craftrpc.mstblockchain.com`
- **RPC (WSS):** `wss://mariorpc.mstblockchain.com`, `wss://craftrpc.mstblockchain.com`

**Registry (MST mainnet):** [`0x6381AFDbe28D591559E404ccA3e94CAfeeC81299`](https://mstscan.com/address/0x6381AFDbe28D591559E404ccA3e94CAfeeC81299#code), verified on mstscan.

## Project layout

| Path | Purpose |
|---|---|
| `contracts/EthereumDIDRegistry.sol` | ERC-1056 registry, ported from [uport-project/ethr-did-registry](https://github.com/uport-project/ethr-did-registry) to Solidity 0.8 |
| `hardhat.config.js` | `mst` network and mstscan verification settings |
| `scripts/deploy.js` | Deploys the registry and writes the address to `deployments.json` |
| `scripts/resolve.mjs` | Resolves a `did:ethr:mst:` DID against the deployed registry |
| `scripts/check-network.js` | Read-only RPC check (no key needed) |
| `test/Registry.test.js` | Local tests for owner, delegate and attribute changes |

## Setup

```bash
npm install
cp .env.example .env    # then put your deployer key in .env
```

`.env` holds your private key. It is listed in `.gitignore`, so never commit it or share it. The deployer account needs a small amount of MSTC for gas.

| Variable | Required | Meaning |
|---|---|---|
| `PRIVATE_KEY` | yes (to deploy) | Deployer key. `DEPLOYER_KEY` is also accepted. |
| `MST_RPC` | no | Overrides the RPC URL |
| `MST_DID_REGISTRY` | no | Registry address for `resolve`, if `deployments.json` is missing |

> **Windows:** run commands from `D:\universal-did` (uppercase drive letter). A lowercase `d:\` path can make Node load packages twice and break Hardhat plugins.

## Step 1: Deploy the DID registry

```bash
npm test                         # compile and run local tests
npm run check                    # confirm the MST RPC is reachable
npm run deploy                   # deploy to MST mainnet, writes deployments.json
npm run verify -- <address>      # publish the source on mstscan
```

## Step 2: Resolve DIDs (`did:ethr` with an MST network)

`ethr-did-resolver` accepts custom networks and a custom registry address, so no method registration is needed:

```js
import { Resolver } from "did-resolver";
import { getResolver } from "ethr-did-resolver";

const resolver = new Resolver(getResolver({
  networks: [{
    name: "mst",
    chainId: 4646,
    rpcUrl: "https://mariorpc.mstblockchain.com",
    registry: "0x6381AFDbe28D591559E404ccA3e94CAfeeC81299",
  }],
}));

await resolver.resolve("did:ethr:mst:0xabc…");   // or did:ethr:0x1226:0xabc…
```

From the command line:

```bash
npm run resolve -- did:ethr:mst:0xYourAddress
```

This works with Veramo, `ethr-did` and existing `did:ethr` verifiers.

## did:mst (Universal Resolver)

`did:mst:0x…` is this project's own DID method, so people can look up `did:mst:` DIDs on [dev.uniresolver.io](https://dev.uniresolver.io). It resolves mainnet (`did:mst:0x…`) and testnet (`did:mst:testnet:0x…`) DIDs. The spec is in [docs/did-mst-method.md](docs/did-mst-method.md) and the resolver driver is in [driver/](driver/).

### Run the driver

```bash
docker build -t ghoul62/uni-resolver-driver-did-mst driver
docker run -p 8080:8080 -e MST_DID_REGISTRY=0x6381AFDbe28D591559E404ccA3e94CAfeeC81299 ghoul62/uni-resolver-driver-did-mst
curl http://localhost:8080/1.0/identifiers/did:mst:0xYourAddress
```

| Variable | Default |
|---|---|
| `MST_DID_REGISTRY` | `0x6381AFDbe28D591559E404ccA3e94CAfeeC81299` |
| `MST_RPC` | `https://mariorpc.mstblockchain.com` |
| `MST_CHAIN_ID` | `4646` |
| `MST_TESTNET_RPC` | `https://testnetrpc.mstblockchain.com` |
| `MST_TESTNET_CHAIN_ID` | `91562037` |
| `MST_TESTNET_DID_REGISTRY` | `0xCdceF2336831C45202dCd739BDcF3D0661E342c7` |
| `PORT` | `8080` |

### Getting listed on dev.uniresolver.io

1. ~~Deploy and verify the registry~~ Done: [`0x6381AFDbe28D591559E404ccA3e94CAfeeC81299`](https://mstscan.com/address/0x6381AFDbe28D591559E404ccA3e94CAfeeC81299#code)
2. Push the driver image to Docker Hub.
3. Register the method name: PR to [w3c/did-extensions](https://github.com/w3c/did-extensions) adding `methods/mst.json` that links to the spec.
4. Add the driver: PR to [decentralized-identity/universal-resolver](https://github.com/decentralized-identity/universal-resolver) with
   - a `driver-did-mst` service in `docker-compose.yml` (image, port 8080, env vars),
   - a driver entry in `uni-resolver-web/src/main/resources/application.yml` with pattern `^(did:mst:.+)$` and a test identifier,
   - a row in the README's driver table.
5. After the PR is merged, `did:mst:` DIDs resolve on dev.uniresolver.io.
