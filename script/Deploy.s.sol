// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Crowdfunding} from "../src/Crowdfunding.sol";

interface VmScript {
    function startBroadcast() external;
    function stopBroadcast() external;
}

contract Deploy {
    VmScript private constant vm =
        VmScript(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run() external returns (Crowdfunding campaign) {
        // Example: 1 ETH goal, 7-day campaign.
        vm.startBroadcast();
        campaign = new Crowdfunding(1 ether, 7 days);
        vm.stopBroadcast();
    }
}
