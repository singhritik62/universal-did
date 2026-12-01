# did:mst Method Specification

**Version:** 1.0 (draft)
**Method name:** `mst`
**Networks:** MST Mainnet, chain ID 4646 (`0x1226`); MST Testnet, chain ID 91562037

## 1. Overview

`did:mst` identifies accounts on MST Mainnet. DID documents are built from an ERC-1056 registry contract (`EthereumDIDRegistry`) on MST. The method follows the same data model and registry events as `did:ethr`.

## 2. DID syntax

```abnf
mst-did            = "did:mst:" [ mst-network ":" ] mst-specific-id
mst-network        = "mainnet" / "testnet"
mst-specific-id    = ethereum-address / public-key-hex
ethereum-address   = "0x" 40HEXDIG
public-key-hex     = "0x" 66HEXDIG   ; compressed secp256k1 public key
```

Without a network segment the DID refers to MST Mainnet. `did:mst:mainnet:` is an equivalent explicit form.

Examples:

```
did:mst:0xb9c5714089478a327f09197987f16f9e5d936e8a
did:mst:0x0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
did:mst:testnet:0x3b0BC51Ab9De1e5B7B6E34E5b960285805C41736
```

## 3. Registry

| Network | Chain ID | Registry (ERC-1056) | RPC |
|---|---|---|---|
| Mainnet | 4646 | [`0x6381AFDbe28D591559E404ccA3e94CAfeeC81299`](https://mstscan.com/address/0x6381AFDbe28D591559E404ccA3e94CAfeeC81299#code) | `https://mariorpc.mstblockchain.com` |
| Testnet | 91562037 | `0xCdceF2336831C45202dCd739BDcF3D0661E342c7` | `https://testnetrpc.mstblockchain.com` |

## 4. Operations

### Create
Any secp256k1 key pair creates a DID with no transaction. The default document has one verification method for the account (`#controller`, type `EcdsaSecp256k1RecoveryMethod2020`, `blockchainAccountId` `eip155:<chainId>:<address>`). For a public-key DID, a second method (`#controllerKey`) holds the key.

### Read (resolve)
1. Validate the identifier against the syntax above.
2. Call `identityOwner(identity)` and `changed(identity)` on the registry.
3. Walk back through `DIDOwnerChanged`, `DIDDelegateChanged` and `DIDAttributeChanged` events using the `previousChange` block links.
4. Build the document: the owner sets the controller; unexpired delegates add verification methods; unexpired `did/pub/…` attributes add keys and `did/svc/…` attributes add services.
5. Return `versionId` (last change block) and `updated` in the document metadata.

Reference resolver: `driver/` in this repository (Universal Resolver driver, `GET /1.0/identifiers/{did}`).

### Update
The current owner, or a relayer with the owner's signature (`*Signed` functions), calls:
- `changeOwner` to transfer control
- `addDelegate` / `revokeDelegate` for time-limited signing or authentication keys
- `setAttribute` / `revokeAttribute` for public keys and service endpoints

### Deactivate
Call `changeOwner(identity, 0x0000000000000000000000000000000000000000)`. A document whose owner is the null address resolves with `deactivated: true` and no verification methods.

## 5. Security considerations

- Only the current owner can update a DID; the contract enforces this for direct and signed calls.
- Signed updates include the registry address and a per-owner nonce, so a signature can be used once and only on this registry.
- Signatures do not include the chain ID. The registry address must not be reused on another chain by the same deployer and nonce.
- Delegates and attributes expire on chain at their `validTo` time.
- Owners should protect their key; losing it means losing control of the DID unless it was transferred first.

## 6. Privacy considerations

- All updates are public and permanent on the MST network.
- Do not put personal data in attributes or service endpoints.
- Use a fresh key per DID where unlinkability matters.

## 7. Reference implementation

- Registry contract: `contracts/EthereumDIDRegistry.sol`
- Resolver driver: `driver/` (supports mainnet and testnet; Docker image [`ghoul62/uni-resolver-driver-did-mst`](https://hub.docker.com/r/ghoul62/uni-resolver-driver-did-mst))
