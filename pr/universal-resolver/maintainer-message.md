Hi @BernhardFuchs,

`did:mst` was merged in #580 but isn't available on dev.uniresolver.io yet (`/1.0/methods` doesn't list `mst`). This PR updates the driver to resolve MST Mainnet as well as Testnet, and fixes the Testnet chain ID, which has changed from 4545 to 91562037.

Could you deploy `driver-did-mst` on dev.uniresolver.io once this is merged? Both test identifiers resolve with the pinned image `ghoul62/uni-resolver-driver-did-mst:1.1.0`.

Thanks!
