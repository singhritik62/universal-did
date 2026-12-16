# did:mst Method Specification

**Version:** 1.1 (draft)
**Method name:** `mst`

## 1. Overview and relationship to did:ethr

`did:mst` is a profile of the [`did:ethr` method specification](https://github.com/decentralized-identity/ethr-did-resolver/blob/master/doc/did-method-spec.md) for the MST blockchain, an EVM-compatible network.

The `did:ethr` specification is **normative** for `did:mst`. Implementers MUST follow it for the DID document format, JSON-LD contexts, CRUD operations, event processing, identifiers of document entries, metadata, `versionId` / `versionTime`, and its Security and Privacy Considerations, **except as changed in this document**.

| Topic | did:ethr | did:mst |
|---|---|---|
| Prefix | `did:ethr:` | `did:mst:` |
| Network segment | name or hex chain ID; Ethereum mainnet if omitted | `mainnet` or `testnet`; MST Mainnet if omitted |
| Registry | per network | the MST registries in section 3 |
| `blockchainAccountId` | `eip155:<chainId>:<address>` | same, with chain ID 4646 (mainnet) or 91562037 (testnet) |

An existing `did:ethr` resolver supports `did:mst` by configuring the networks in section 3 and replacing the `did:ethr:<network>:` prefix in its output.

## 2. DID syntax

```abnf
mst-did          = "did:mst:" [ mst-network ":" ] mst-specific-id
mst-network      = "mainnet" / "testnet"
mst-specific-id  = ethereum-address / public-key-hex
ethereum-address = "0x" 40HEXDIG
public-key-hex   = "0x" 66HEXDIG   ; compressed secp256k1 public key
```

`did:mst:<id>` and `did:mst:mainnet:<id>` refer to the same subject. The method name and network MUST be lowercase. The hexadecimal identifier is case-insensitive.

## 3. Target system

| Network | Chain ID | ERC-1056 registry | RPC |
|---|---|---|---|
| Mainnet | 4646 (`0x1226`) | [`0x6381AFDbe28D591559E404ccA3e94CAfeeC81299`](https://mstscan.com/address/0x6381AFDbe28D591559E404ccA3e94CAfeeC81299#code) (source verified) | `https://mariorpc.mstblockchain.com` |
| Testnet | 91562037 | `0xCdceF2336831C45202dCd739BDcF3D0661E342c7` | `https://testnetrpc.mstblockchain.com` |

The testnet registry is for testing only. It was not deployed or reviewed by the authors of this specification.

## 4. Operations

### 4.1 Create

No transaction, fee or registration is needed.

1. Generate a secp256k1 private key with a cryptographically secure random source, and keep it secret.
2. Derive the public key.
3. Form the identifier in one of two ways:
   - **Address:** take the Keccak-256 hash of the 64-byte uncompressed public key (without the `0x04` prefix) and use its last 20 bytes.
   - **Public key:** use the 33-byte compressed public key.
4. Prefix it with `did:mst:` or `did:mst:testnet:`.

```js
import { Wallet } from "ethers";

const wallet = Wallet.createRandom();
const addressDid = `did:mst:${wallet.address}`;
const publicKeyDid = `did:mst:${wallet.signingKey.compressedPublicKey}`;
```

**Relation to MST:** the key is an ordinary MST account key. The account's address is the `identity` in the registry and is its own `owner` until the owner is changed. The account needs MSTC only if it sends update transactions itself.

### 4.2 Read

As in `did:ethr`:

1. Validate the DID against section 2 and select the network.
2. For a public-key DID, derive the address; that address is the `identity`.
3. Call `changed(identity)` on the registry. If it is zero, return the default document.
4. Otherwise follow `previousChange` links to collect `DIDOwnerChanged`, `DIDDelegateChanged` and `DIDAttributeChanged` events, then apply them oldest first, ignoring entries whose `validTo` has passed.

The default document for an address DID:

```json
{
  "@context": ["https://www.w3.org/ns/did/v1", "https://w3id.org/security/suites/secp256k1recovery-2020/v2"],
  "id": "did:mst:0xb9c5714089478a327f09197987f16f9e5d936e8a",
  "verificationMethod": [{
    "id": "did:mst:0xb9c5714089478a327f09197987f16f9e5d936e8a#controller",
    "type": "EcdsaSecp256k1RecoveryMethod2020",
    "controller": "did:mst:0xb9c5714089478a327f09197987f16f9e5d936e8a",
    "blockchainAccountId": "eip155:4646:0xb9c5714089478a327f09197987f16f9e5d936e8a"
  }],
  "authentication": ["did:mst:0xb9c5714089478a327f09197987f16f9e5d936e8a#controller"],
  "assertionMethod": ["did:mst:0xb9c5714089478a327f09197987f16f9e5d936e8a#controller"]
}
```

A public-key DID also has `#controllerKey` while the identity is its own owner.

### 4.3 Update

The current `owner` sends a transaction to the registry. `identity` is the address from section 4.2.

| Change | Function |
|---|---|
| Rotate the controller key | `changeOwner(identity, newOwner)` |
| Add or revoke a delegate key (`veriKey`, `sigAuth`) | `addDelegate(identity, delegateType, delegate, validity)` / `revokeDelegate(identity, delegateType, delegate)` |
| Add or revoke a public key or service | `setAttribute(identity, name, value, validity)` / `revokeAttribute(identity, name, value)` |

`validity` is in seconds. Attribute names (`did/pub/...`, `did/svc/...`) are those of `did:ethr`.

```js
import { Contract, JsonRpcProvider, Wallet, encodeBytes32String, toUtf8Bytes } from "ethers";

const provider = new JsonRpcProvider("https://mariorpc.mstblockchain.com");
const owner = new Wallet(process.env.PRIVATE_KEY, provider);
const registry = new Contract(
  "0x6381AFDbe28D591559E404ccA3e94CAfeeC81299",
  ["function setAttribute(address,bytes32,bytes,uint256)"],
  owner
);
await registry.setAttribute(
  owner.address,
  encodeBytes32String("did/svc/LinkedDomains"),
  toUtf8Bytes("https://example.com"),
  86400
);
```

Each function has a `...Signed` form so another account can pay the fee. The owner signs, and the sender submits, the Keccak-256 hash of the tightly packed values:

`0x19, 0x00, registry, nonce[currentOwner], identity, "<functionName>", <function arguments>`

### 4.4 Deactivate

The owner calls `changeOwner(identity, 0x0000000000000000000000000000000000000000)`. A resolver MUST then return `deactivated: true` with empty `verificationMethod`, `authentication` and `assertionMethod`, and MUST keep treating the DID as deactivated regardless of later events.

**Difference from the did:ethr text:** the ERC-1056 contract does not itself block later transactions. With the owner set to zero, `identityOwner` returns the `identity` address again, so the original key can still send transactions. Deactivation is therefore enforced by resolvers, and contracts that call `identityOwner` or `validDelegate` MUST NOT assume they reflect it.

## 5. Security considerations

All `did:ethr` security considerations apply. In addition:

- **Network trust:** resolution is only as trustworthy as the MST RPC endpoint and MST consensus. Verifiers with high assurance needs SHOULD run their own node or compare independent endpoints.
- **Availability:** the RPC endpoints in section 3 are operated by the network; resolution fails if none is reachable.
- **Replay of signed updates:** the signed data contains the registry address and a per-owner nonce but no chain ID. A signature could be replayed on another chain only where a registry has the same address and the same nonce. Deployers SHOULD NOT reproduce these registry addresses on other chains.
- **Testnet:** `did:mst:testnet:` identifiers MUST NOT be relied on for production trust decisions.
- **Key loss and compromise:** there is no recovery if the owner key is lost. A compromised owner key gives full control of the DID. The owner MAY be a multi-signature contract.
- **Meaning of resolution:** any syntactically valid DID resolves. Resolution proves which keys control the identifier, not who the subject is.

## 6. Privacy considerations

All `did:ethr` privacy considerations apply. In addition:

- Registry events on MST are public and permanent, including revoked and expired values. They are visible on [mstscan](https://mstscan.com).
- Personal data MUST NOT be written to the registry. Use off-chain Verifiable Credentials instead.
- The same key used on MST and on other EVM chains has the same address and can be correlated. Use a separate key per context.
- RPC operators can observe which DIDs a client resolves.

## 7. Reference implementation

- Registry: the verified source linked in section 3, and [`contracts/`](https://github.com/singhritik62/universal-did/tree/main/contracts).
- Resolver: [`driver/`](https://github.com/singhritik62/universal-did/tree/main/driver), a Universal Resolver driver built on `ethr-did-resolver`; image [`ghoul62/uni-resolver-driver-did-mst`](https://hub.docker.com/r/ghoul62/uni-resolver-driver-did-mst). Version 1.1.0 does not yet accept the `versionId` and `versionTime` query parameters.
