# PR drafts for listing did:mst

## 1. w3c/did-extensions (opened)
https://github.com/w3c/did-extensions/pull/784, adds `methods/mst.json`.

## 2. decentralized-identity/universal-resolver (draft, not opened)
- `universal-resolver/changes.md`: exact edits to `docker-compose.yml`, `application.yml` and `README.md`
- `universal-resolver/pr-body.md`: PR description
- `universal-resolver/maintainer-message.md`: comment asking maintainers to deploy on dev.uniresolver.io

Before opening:
- Push `ghoul62/uni-resolver-driver-did-mst:1.1.0` to Docker Hub
- Push the driver and spec changes to GitHub
- LICENSE (Apache-2.0) added locally; push it with the other changes
- Agree the change with MST and the current driver author (@navinjoshimongoosetech)
