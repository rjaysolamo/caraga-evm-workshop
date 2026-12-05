// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Crowdfunding} from "../src/Crowdfunding.sol";

interface Vm {
    function deal(address account, uint256 newBalance) external;
    function warp(uint256 timestamp) external;
    function prank(address sender) external;
    function expectRevert(bytes4 selector) external;
}

contract CrowdfundingTest {
    Vm private constant vm =
        Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    uint256 private constant GOAL = 5 ether;
    uint256 private constant DURATION = 7 days;

    Crowdfunding private campaign;
    address private constant ALICE = address(0xA11CE);
    address private constant BOB = address(0xB0B);

    receive() external payable {}

    function setUp() public {
        campaign = new Crowdfunding(GOAL, DURATION);
        vm.deal(ALICE, 10 ether);
        vm.deal(BOB, 10 ether);
    }

    function testContributionUpdatesAccounting() public {
        vm.prank(ALICE);
        campaign.contribute{value: 2 ether}();

        require(campaign.totalRaised() == 2 ether, "wrong total");
        require(campaign.contributions(ALICE) == 2 ether, "wrong contribution");
        require(address(campaign).balance == 2 ether, "wrong balance");
    }

    function testRejectsZeroContribution() public {
        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.ZeroContribution.selector);
        campaign.contribute();
    }

    function testRejectsContributionAfterDeadline() public {
        vm.warp(campaign.deadline());
        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.CampaignEnded.selector);
        campaign.contribute{value: 1 ether}();
    }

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

    function testOnlyCreatorCanWithdraw() public {
        vm.prank(ALICE);
        campaign.contribute{value: GOAL}();
        vm.warp(campaign.deadline());

        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.NotCreator.selector);
        campaign.withdraw();
    }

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

    function testCannotRefundWhenGoalReached() public {
        vm.prank(ALICE);
        campaign.contribute{value: GOAL}();
        vm.warp(campaign.deadline());

        vm.prank(ALICE);
        vm.expectRevert(Crowdfunding.GoalReached.selector);
        campaign.claimRefund();
    }

    function testCannotWithdrawBeforeDeadline() public {
        vm.prank(ALICE);
        campaign.contribute{value: GOAL}();

        vm.expectRevert(Crowdfunding.CampaignActive.selector);
        campaign.withdraw();
    }
}
