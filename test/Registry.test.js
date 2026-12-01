require("@nomicfoundation/hardhat-chai-matchers");
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EthereumDIDRegistry", () => {
  it("handles owner, delegate and attribute changes", async () => {
    const [a, b, c] = await ethers.getSigners();
    const r = await ethers.deployContract("EthereumDIDRegistry");
    expect(await r.identityOwner(a.address)).to.equal(a.address);

    const veriKey = ethers.encodeBytes32String("veriKey");
    await r.addDelegate(a.address, veriKey, c.address, 3600);
    expect(await r.validDelegate(a.address, veriKey, c.address)).to.equal(true);

    await expect(r.setAttribute(a.address, ethers.encodeBytes32String("did/svc/Web"), ethers.toUtf8Bytes("https://x"), 3600))
      .to.emit(r, "DIDAttributeChanged");

    await r.changeOwner(a.address, b.address);
    expect(await r.identityOwner(a.address)).to.equal(b.address);
    await expect(r.changeOwner(a.address, a.address)).to.be.revertedWith("bad_actor");
  });
});
