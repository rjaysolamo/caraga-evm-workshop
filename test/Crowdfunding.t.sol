// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Crowdfunding} from "../src/Crowdfunding.sol";

// Minimal interface for Foundry's built-in test cheatcodes at the hevm address.
interface Vm {
    function deal(address account, uint256 newBalance) external; // Set an account's ETH balance.
    function warp(uint256 timestamp) external; // Change simulated block.timestamp.
    function prank(address sender) external; // Make the next call appear to come from sender.
    function expectRevert(bytes4 selector) external; // Assert the next call reverts with this error.
}

/// @notice Unit tests for expected crowdfunding behavior.
contract CrowdfundingTest {
    // Foundry cheatcodes are exposed at this deterministic special address.
    Vm private constant vm =
        Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    // Shared test configuration: a 5 ETH target and a 7-day campaign.
    uint256 private constant GOAL = 5 ether;
    uint256 private constant DURATION = 7 days;

    Crowdfunding private campaign;
    address private constant ALICE = address(0xA11CE);
    address private constant BOB = address(0xB0B);

    // Lets this test contract receive ETH when it acts as the campaign creator.
    receive() external payable {}

    /// @notice Foundry runs setUp before every test to create isolated state.
    function setUp() public {
        campaign = new Crowdfunding(GOAL, DURATION);
        vm.deal(ALICE, 10 ether);
        vm.deal(BOB, 10 ether);
    }

    /// @notice Contribution updates the sender's credit, total raised, and contract balance.
    function testContributionUpdatesAccounting() public {
        vm.prank(ALICE);
        campaign.contribute{value: 2 ether}();

        require(campaign.totalRaised() == 2 ether, "wrong total");
        require(campaign.contributions(ALICE) == 2 ether, "wrong contribution");
        require(address(campaign).balance == 2 ether, "wrong balance");
    }

    /// @notice A zero-value contribution must revert with ZeroContribution.
    function testRejectsZeroContribution() public {
        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.ZeroContribution.selector);
        campaign.contribute();
    }

    /// @notice Contributions at or after the deadline must be rejected.
    function testRejectsContributionAfterDeadline() public {
        vm.warp(campaign.deadline());
        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.CampaignEnded.selector);
        campaign.contribute{value: 1 ether}();
    }

    /// @notice Creator receives the full balance when the goal was reached.
    function testCreatorWithdrawsAfterGoalReached() public {
        vm.prank(ALICE);
        campaign.contribute{value: 3 ether}();
        vm.prank(BOB);
        campaign.contribute{value: 2 ether}();

        uint256 creatorBalanceBefore = address(this).balance;
        vm.warp(campaign.deadline());
        campaign.withdraw();

        require(campaign.fundsWithdrawn(), "not marked withdrawn");
        require(address(campaign).balance == 0, "funds remain");
        require(address(this).balance == creatorBalanceBefore + GOAL, "wrong payout");
    }

    /// @notice A contributor cannot withdraw funds on behalf of the creator.
    function testOnlyCreatorCanWithdraw() public {
        vm.prank(ALICE);
        campaign.contribute{value: GOAL}();
        vm.warp(campaign.deadline());

        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.NotCreator.selector);
        campaign.withdraw();
    }

    /// @notice Contributors recover their contribution after an unsuccessful campaign.
    function testContributorCanRefundWhenGoalFails() public {
        vm.prank(ALICE);
        campaign.contribute{value: 2 ether}();
        vm.warp(campaign.deadline());

        uint256 balanceBefore = ALICE.balance;
        vm.prank(ALICE);
        campaign.claimRefund();

        require(ALICE.balance == balanceBefore + 2 ether, "refund missing");
        require(campaign.contributions(ALICE) == 0, "contribution not cleared");
    }

    /// @notice Refunds are forbidden when the campaign reached its goal.
    function testCannotRefundWhenGoalReached() public {
        vm.prank(ALICE);
        campaign.contribute{value: GOAL}();
        vm.warp(campaign.deadline());

        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.GoalReached.selector);
        campaign.claimRefund();
    }

    /// @notice Creator withdrawal is blocked while the campaign is still active.
    function testCannotWithdrawBeforeDeadline() public {
        vm.prank(ALICE);
        campaign.contribute{value: GOAL}();

        vm.expectRevert(Crowdfunding.CampaignActive.selector);
        campaign.withdraw();
    }
}
