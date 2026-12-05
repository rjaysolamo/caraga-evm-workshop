// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Crowdfunding} from "../src/Crowdfunding.sol";

// Minimal interface for Foundry's deployment broadcast cheatcodes.
interface VmScript {
    function startBroadcast() external; // Broadcast subsequent transactions using the selected account.
    function stopBroadcast() external; // Stop broadcasting transactions.
}

/// @notice Deployment script for the workshop crowdfunding contract.
contract Deploy {
    // Foundry maps this special address to its script cheatcode implementation.
    VmScript private constant vm =
        VmScript(address(uint160(uint256(keccak256("hevm cheat code")))));

    /// @notice Deploy a campaign with a 1 ETH goal and a seven-day duration.
    /// @return campaign The newly deployed contract instance.
    function run() external returns (Crowdfunding campaign) {
        // Example: 1 ETH goal, 7-day campaign.
        vm.startBroadcast(); // Start sending deployment transactions to the selected RPC network.
        campaign = new Crowdfunding(1 ether, 7 days); // Deploy and initialize the campaign.
        vm.stopBroadcast(); // Finish broadcasting.
    }
}
