// frontend/src/app/constants/index.js
export const contractAddress = "0x8FAb5296C5FBA05D362c002F1F8Ef669FcdFABfe";

export const abi = [
  {
    "inputs": [
      { "internalType": "bytes32", "name": "entryHash", "type": "bytes32" },
      { "internalType": "uint8", "name": "score", "type": "uint8" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "submitEntry",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getMyEntries",
    "outputs": [
      {
        "components": [
          { "internalType": "bytes32", "name": "entryHash", "type": "bytes32" },
          { "internalType": "uint8", "name": "score", "type": "uint8" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
        ],
        "internalType": "struct BowelLog.Entry[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "bytes32", "name": "entryHash", "type": "bytes32" },
      { "indexed": false, "internalType": "uint8",   "name": "score", "type": "uint8" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "EntrySummary",
    "type": "event"
  }
];
