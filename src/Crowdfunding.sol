// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title Crowdfunding
/// @notice A minimal ETH crowdfunding campaign for the Caraga EVM workshop.
/// @dev Educational example. Review and audit before any production use.
contract Crowdfunding {
    error ZeroAddress();
    error InvalidGoal();
    error InvalidDuration();
    error CampaignEnded();
    error CampaignActive();
    error ZeroContribution();
    error GoalNotReached();
    error GoalReached();
    error NotCreator();
    error AlreadyWithdrawn();
    error NothingToRefund();
    error TransferFailed();
    error ReentrantCall();

    address public immutable creator;
    uint256 public immutable goal;
    uint256 public immutable deadline;

    uint256 public totalRaised;
    bool public fundsWithdrawn;
    bool private locked;

    mapping(address contributor => uint256 amount) public contributions;

    event ContributionReceived(address indexed contributor, uint256 amount);
    event FundsWithdrawn(address indexed creator, uint256 amount);
    event RefundClaimed(address indexed contributor, uint256 amount);

    modifier nonReentrant() {
        if (locked) revert ReentrantCall();
        locked = true;
        _;
        locked = false;
    }

    constructor(uint256 goalWei, uint256 durationSeconds) {
        if (msg.sender == address(0)) revert ZeroAddress();
        if (goalWei == 0) revert InvalidGoal();
        if (durationSeconds == 0) revert InvalidDuration();

        creator = msg.sender;
        goal = goalWei;
        deadline = block.timestamp + durationSeconds;
    }

    function contribute() external payable {
        if (block.timestamp >= deadline) revert CampaignEnded();
        if (msg.value == 0) revert ZeroContribution();

        contributions[msg.sender] += msg.value;
        totalRaised += msg.value;

        emit ContributionReceived(msg.sender, msg.value);
    }

    function withdraw() external nonReentrant {
        if (msg.sender != creator) revert NotCreator();
        if (block.timestamp < deadline) revert CampaignActive();
        if (totalRaised < goal) revert GoalNotReached();
        if (fundsWithdrawn) revert AlreadyWithdrawn();

        fundsWithdrawn = true;
        uint256 amount = address(this).balance;

        (bool success,) = payable(creator).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit FundsWithdrawn(creator, amount);
    }

    function claimRefund() external nonReentrant {
        if (block.timestamp < deadline) revert CampaignActive();
        if (totalRaised >= goal) revert GoalReached();

        uint256 amount = contributions[msg.sender];
        if (amount == 0) revert NothingToRefund();

        contributions[msg.sender] = 0;

        (bool success,) = payable(msg.sender).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit RefundClaimed(msg.sender, amount);
    }
}
