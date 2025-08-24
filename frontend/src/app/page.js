"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { abi, contractAddress } from "./constants";

export default function Page() {
  const [address, setAddress] = useState("");
  const [details, setDetails] = useState(""); // 明文内容（前端做hash）
  const [score, setScore] = useState(5);      // 评分 1~5
  const [txHash, setTxHash] = useState("");
  const [entries, setEntries] = useState([]); // 我的历史记录
  const [events, setEvents] = useState([]);   // 事件监听列表

  async function ensureSepolia(provider) {
    try {
      await provider.send("wallet_switchEthereumChain", [{ chainId: "0xaa36a7" }]);
    } catch (err) {
      if (err?.code === 4902) {
        await provider.send("wallet_addEthereumChain", [
          {
            chainId: "0xaa36a7",
            chainName: "Sepolia",
            nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
            rpcUrls: ["https://sepolia.infura.io/v3/"], // 你本地钱包通常自带
            blockExplorerUrls: ["https://sepolia.etherscan.io/"],
          },
        ]);
      } else {
        throw err;
      }
    }
  }

  // 连接钱包 + 切到Sepolia + 拉取我的记录 + 开启事件监听
  async function connect() {
    if (!window.ethereum) {
      alert("请先安装 MetaMask");
      return;
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    await ensureSepolia(provider);
    const signer = await provider.getSigner();
    const addr = await signer.getAddress();
    setAddress(addr);

    await fetchMyEntries();     // 连接后立刻读取一次
    listenToEvents(provider);   // 开启事件监听
  }

  // 读取“我”的记录（如果还未提交过，可能是空数组）
  async function fetchMyEntries() {
    if (!window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(contractAddress, abi, provider);

    try {
      const list = await contract.getMyEntries();
      // 格式化成易读结构
      const formatted = list.map((it) => ({
        entryHash: it.entryHash,
        score: Number(it.score),
        timestamp: new Date(Number(it.timestamp) * 1000).toLocaleString(),
      }));
      setEntries(formatted);
      console.log("我的日志：", formatted);
    } catch (e) {
      console.error("读取失败：", e);
    }
  }

  // 【关键】先写一条，再读
  async function submitOne() {
    if (!window.ethereum) return;
    if (!details) {
      alert("请输入明文内容（前端会自动做哈希）");
      return;
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    await ensureSepolia(provider);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(contractAddress, abi, signer);

    const entryHash = ethers.id(details); // v6: keccak256(utf8Bytes(details))
    const scoreNum = Number(score);
    const ts = Math.floor(Date.now() / 1000);

    try {
      const tx = await contract.submitEntry(entryHash, scoreNum, ts);
      setTxHash(tx.hash);
      await tx.wait();
      setDetails("");
      await fetchMyEntries(); // 写入成功后再拉取
    } catch (e) {
      console.error("提交失败：", e);
      alert("提交失败，请打开控制台查看错误详情");
    }
  }

  // 事件监听（事件名是 EntrySummary，不是 LogAdded）
  function listenToEvents(provider) {
    const contract = new ethers.Contract(contractAddress, abi, provider);
    contract.on("EntrySummary", (user, entryHash, score, timestamp) => {
      const item = {
        user,
        entryHash,
        score: Number(score),
        timestamp: new Date(Number(timestamp) * 1000).toLocaleString(),
      };
      console.log("📡 监听到事件：", item);
      setEvents((prev) => [item, ...prev]);
    });
  }

  // 刚打开页面时，尝试读取（未连接也可能失败，不紧要）
  useEffect(() => {
    fetchMyEntries();
  }, []);

  return (
    <main className="min-h-screen p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">BowelLog DApp 📝</h1>

      {!address ? (
        <button
          onClick={connect}
          className="px-4 py-2 rounded bg-blue-600 text-white"
        >
          连接钱包（Sepolia）
        </button>
      ) : (
        <div className="mb-4">
          <p className="text-sm text-gray-600 break-all">已连接：{address}</p>
        </div>
      )}

      <div className="space-y-3 mb-6">
        <input
          className="border rounded px-3 py-2 w-full"
          placeholder="请输入明文内容（会做哈希上链）"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <div className="flex items-center gap-2">
          <label>评分(1-5)：</label>
          <input
            type="number"
            min={1}
            max={5}
            className="border rounded px-2 py-1 w-20"
            value={score}
            onChange={(e) => setScore(e.target.value)}
          />
        </div>
        <button
          onClick={submitOne}
          className="px-4 py-2 rounded bg-green-600 text-white"
        >
          提交一条记录（先写后读）
        </button>
      </div>

      {txHash && (
        <div className="mt-2 text-sm">
          最近交易：
          <a
            className="text-blue-600 underline break-all"
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            {txHash}
          </a>
        </div>
      )}

      <div className="mt-6">
        <h3 className="font-semibold mb-2">🧾 我的记录：</h3>
        {entries.length === 0 ? (
          <p className="text-gray-500">（还没有数据。先在上面提交一条～）</p>
        ) : (
          <ul className="space-y-2">
            {entries.map((e, idx) => (
              <li key={idx} className="border p-2 rounded">
                <p>哈希: {e.entryHash}</p>
                <p>评分: {e.score}</p>
                <p>时间: {e.timestamp}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {events.length > 0 && (
        <div className="mt-8">
          <h3 className="font-semibold mb-2">📡 实时事件：</h3>
          <ul className="space-y-2">
            {events.map((e, idx) => (
              <li key={idx} className="border p-2 rounded">
                <p>用户: {e.user}</p>
                <p>哈希: {e.entryHash}</p>
                <p>评分: {e.score}</p>
                <p>时间: {e.timestamp}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
