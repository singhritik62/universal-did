# Changes to decentralized-identity/universal-resolver

## docker-compose.yml

Replace the existing `driver-did-mst` service:

```yaml
  driver-did-mst:
    image: ghoul62/uni-resolver-driver-did-mst:1.1.0
    ports:
      - "8086:8080"
    environment:
      - MST_RPC=${uniresolver_driver_did_mst_rpc:-https://mariorpc.mstblockchain.com}
      - MST_CHAIN_ID=${uniresolver_driver_did_mst_chain_id:-4646}
      - MST_DID_REGISTRY=${uniresolver_driver_did_mst_registry:-0x6381AFDbe28D591559E404ccA3e94CAfeeC81299}
      - MST_TESTNET_RPC=${uniresolver_driver_did_mst_testnet_rpc:-https://testnetrpc.mstblockchain.com}
      - MST_TESTNET_CHAIN_ID=${uniresolver_driver_did_mst_testnet_chain_id:-91562037}
      - MST_TESTNET_DID_REGISTRY=${uniresolver_driver_did_mst_testnet_registry:-0xCdceF2336831C45202dCd739BDcF3D0661E342c7}
```

## uni-resolver-web/src/main/resources/application.yml

Replace the existing `did:mst` entry:

```yaml
    - pattern: "^(did:mst:.+)$"
      url: ${uniresolver_web_driver_url_did_mst:http://driver-did-mst:8080/}
      testIdentifiers:
        - did:mst:0x0a4A55f9899f5Ec4e48892e0202A1A5bcEd5fD0E
        - did:mst:testnet:0x3b0BC51Ab9De1e5B7B6E34E5b960285805C41736
```

## README.md

Add to the driver table:

```
| [did-mst](https://github.com/singhritik62/universal-did/tree/main/driver) | 1.1.0 | [1.0 (draft)](https://github.com/singhritik62/universal-did/blob/main/docs/did-mst-method.md) | [ghoul62/uni-resolver-driver-did-mst](https://hub.docker.com/r/ghoul62/uni-resolver-driver-did-mst) | MST Blockchain (mainnet and testnet), ERC-1056 registry. Contact: @singhritik62 |
```

Add to the curl examples:

```
	curl -X GET http://localhost:8080/1.0/identifiers/did:mst:0x0a4A55f9899f5Ec4e48892e0202A1A5bcEd5fD0E
```
