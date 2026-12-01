require("@nomicfoundation/hardhat-chai-matchers");
const { expect } = require("chai");
const { ethers } = require("hardhat");

async function signChangeOwner(r, signer, identity, newOwner) {
  const nonce = await r.nonce(await r.identityOwner(identity));
  const hash = ethers.solidityPackedKeccak256(
    ["bytes1", "bytes1", "address", "uint256", "address", "string", "address"],
    ["0x19", "0x00", await r.getAddress(), nonce, identity, "changeOwner", newOwner]
  );
  return ethers.Signature.from(signer.signingKey.sign(hash));
}

describe("EthereumDIDRegistry signed calls", () => {
  let r, owner, attacker, relayer, target;
  beforeEach(async () => {
    [relayer, target] = await ethers.getSigners();
    owner = ethers.Wallet.createRandom();
    attacker = ethers.Wallet.createRandom();
    r = await ethers.deployContract("EthereumDIDRegistry");
  });

  it("accepts a valid owner signature via a relayer", async () => {
    const s = await signChangeOwner(r, owner, owner.address, target.address);
    await r.connect(relayer).changeOwnerSigned(owner.address, s.v, s.r, s.s, target.address);
    expect(await r.identityOwner(owner.address)).to.equal(target.address);
  });

  it("rejects replay of a used signature", async () => {
    const s = await signChangeOwner(r, owner, owner.address, target.address);
    await r.changeOwnerSigned(owner.address, s.v, s.r, s.s, target.address);
    await expect(r.changeOwnerSigned(owner.address, s.v, s.r, s.s, target.address)).to.be.revertedWith("bad_signature");
  });

  it("rejects a signature from a non-owner", async () => {
    const s = await signChangeOwner(r, attacker, owner.address, attacker.address);
    await expect(r.changeOwnerSigned(owner.address, s.v, s.r, s.s, attacker.address)).to.be.revertedWith("bad_signature");
  });

  it("rejects garbage signatures (ecrecover returns zero)", async () => {
    await expect(r.changeOwnerSigned(owner.address, 27, ethers.ZeroHash, ethers.ZeroHash, attacker.address)).to.be.revertedWith("bad_signature");
  });

  it("blocks non-owners from direct calls", async () => {
    const [, other] = await ethers.getSigners();
    await expect(r.connect(other).setAttribute(owner.address, ethers.ZeroHash, "0x", 1)).to.be.revertedWith("bad_actor");
  });
});
