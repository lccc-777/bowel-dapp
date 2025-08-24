import pkg from "hardhat";
const { ethers } = pkg;

async function main() {
  console.log("开始部署 BowelLog 合约...");

  // 获取合约工厂
  const BowelLog = await ethers.getContractFactory("BowelLog");

  // 部署合约
  const contract = await BowelLog.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ 合约已部署到:", address);
}

main().catch((error) => {
  console.error("❌ 部署出错:", error);
  process.exitCode = 1;
});
