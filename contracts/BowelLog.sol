// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract BowelLog {
    struct Entry {
        bytes32 entryHash;   // 前端对详情做hash（如 keccak256）
        uint8   score;       // 评分（1-5 或你的规则）
        uint256 timestamp;   // 记录时间（前端传或 block.timestamp）
    }

    mapping(address => Entry[]) public entries;

    event EntrySummary(address indexed user, bytes32 entryHash, uint8 score, uint256 timestamp);

    function submitEntry(bytes32 entryHash, uint8 score, uint256 timestamp) external {
        entries[msg.sender].push(Entry(entryHash, score, timestamp));
        emit EntrySummary(msg.sender, entryHash, score, timestamp);
    }

    function getMyEntries() external view returns (Entry[] memory) {
        return entries[msg.sender];
    }
}
