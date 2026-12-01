# PR files for listing did:mst

Before submitting, replace:
- `CONTACT_NAME`, `CONTACT_EMAIL`: maintainer contact for the method
- Port `8180`: any port not already used in universal-resolver's `docker-compose.yml`

## 1. w3c/did-extensions
Add `w3c-did-extensions/methods/mst.json` as `methods/mst.json`.

## 2. decentralized-identity/universal-resolver
- `docker-compose.yml`: add `docker-compose.snippet.yml` under `services:`
- `uni-resolver-web/src/main/resources/application.yml`: add `application.snippet.yml` under `uniresolver.drivers:`
- `README.md`: add `README.snippet.md` to the driver table

Requires the image `ghoul62/uni-resolver-driver-did-mst:1.0.0` on Docker Hub.
