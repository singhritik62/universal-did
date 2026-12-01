## Description

Updates the `did:mst` driver for [MST Blockchain](https://mstblockchain.com) to support MST Mainnet as well as Testnet.

The current `did:mst` entry (#580) resolves MST Testnet only and is configured for chain ID 4545. The MST Testnet RPC now reports chain ID 91562037, so the existing configuration is likely to fail with a network mismatch.

This PR replaces the driver image with one that resolves both networks:

| DID | Network | Chain ID | Registry (ERC-1056) |
|---|---|---|---|
| `did:mst:0x…` | Mainnet | 4646 | [`0x6381AFDbe28D591559E404ccA3e94CAfeeC81299`](https://mstscan.com/address/0x6381AFDbe28D591559E404ccA3e94CAfeeC81299#code) (verified) |
| `did:mst:testnet:0x…` | Testnet | 91562037 | `0xCdceF2336831C45202dCd739BDcF3D0661E342c7` (unchanged) |

Existing `did:mst:testnet:` identifiers keep working; the current test identifier is kept.

- Driver source: https://github.com/singhritik62/universal-did/tree/main/driver (Apache-2.0)
- Method specification: https://github.com/singhritik62/universal-did/blob/main/docs/did-mst-method.md
- W3C DID method registration: w3c/did-extensions#784
- Image: `ghoul62/uni-resolver-driver-did-mst:1.1.0`

cc @navinjoshimongoosetech, author of the current driver.

## Driver contribution checklist

- [x] I have read [`docs/driver-development.md`](https://github.com/decentralized-identity/universal-resolver/blob/main/docs/driver-development.md)
- [x] This PR changes only `docker-compose.yml`, `uni-resolver-web/src/main/resources/application.yml`, `.env` and `README.md`
- [x] The driver source code lives in its own public repository under a permissive open-source license
- [ ] The DID method is registered in the [W3C DID Method Registry](https://w3c.github.io/did-spec-registries/#did-methods) (pending: w3c/did-extensions#784)
- [x] The Docker image is publicly available and uses a pinned version (not `:latest`)
- [x] The test identifiers in `application.yml` resolve with this image
- [x] Contact information is included in the `README.md` driver table
