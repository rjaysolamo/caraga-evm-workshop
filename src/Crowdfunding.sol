// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title Crowdfunding
/// @notice A minimal ETH crowdfunding campaign for the Caraga EVM workshop.
/// @dev Educational example. Review and audit before any production use.
contract Crowdfunding {
    // Custom errors provide concise, gas-efficient reasons for rejected transactions.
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

    // Immutable campaign settings are assigned once during deployment.
    address public immutable creator;
    uint256 public immutable goal;
    uint256 public immutable deadline;

    // Mutable state tracks campaign progress and whether payout has occurred.
    uint256 public totalRaised;
    bool public fundsWithdrawn;
    bool private locked;

    // Maps each contributor's address to the amount they may reclaim if the campaign fails.
    mapping(address contributor => uint256 amount) public contributions;

    // Events are transaction logs that frontends and indexers can monitor.
    event ContributionReceived(address indexed contributor, uint256 amount);
    event FundsWithdrawn(address indexed creator, uint256 amount);
    event RefundClaimed(address indexed contributor, uint256 amount);

    /// @dev A modifier wraps a function with reusable logic. The `_` placeholder
    ///      means: execute the decorated function body at this point.
    ///      This lock blocks a callback from re-entering a protected function.
    modifier nonReentrant() {
        if (locked) revert ReentrantCall(); // Reject nested entry while another call is active.
        locked = true; // Lock before the function body can make external calls.
        _; // Execute the body of the function decorated with this modifier.
        locked = false; // Unlock after successful completion; reverts roll back this change too.
    }

    /// @notice Initializes the creator, funding target, and campaign deadline.
    /// @param goalWei Required amount in wei.
    /// @param durationSeconds Campaign lifetime in seconds.
    constructor(uint256 goalWei, uint256 durationSeconds) {
        if (msg.sender == address(0)) revert ZeroAddress();
        if (goalWei == 0) revert InvalidGoal();
        if (durationSeconds == 0) revert InvalidDuration();

        creator = msg.sender; // The deploying wallet becomes the campaign creator.
        goal = goalWei;
        deadline = block.timestamp + durationSeconds; // Store the campaign's ending timestamp.
    }

    /// @notice Accept ETH contributions before the deadline.
    /// @dev `payable` allows callers to attach ETH; `msg.value` is the amount sent.
    function contribute() external payable {
        if (block.timestamp >= deadline) revert CampaignEnded();
        if (msg.value == 0) revert ZeroContribution();

        contributions[msg.sender] += msg.value; // Credit this sender's contribution.
        totalRaised += msg.value; // Update the campaign-wide amount raised.

        emit ContributionReceived(msg.sender, msg.value);
    }

    /// @notice Allows only the creator to collect funds after a successful campaign.
    /// @dev The modifier protects the external ETH transfer against re-entrancy.
    function withdraw() external nonReentrant {
        if (msg.sender != creator) revert NotCreator();
        if (block.timestamp < deadline) revert CampaignActive();
        if (totalRaised < goal) revert GoalNotReached();
        if (fundsWithdrawn) revert AlreadyWithdrawn();

        fundsWithdrawn = true; // Effects: update state before transferring ETH.
        uint256 amount = address(this).balance;

        // Interaction: attempt to send the full balance; `success` reports whether it worked.
        (bool success,) = payable(creator).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit FundsWithdrawn(creator, amount);
    }

    /// @notice Lets contributors reclaim their ETH if the campaign misses its goal.
    /// @dev Clears the caller's credit before making the external transfer.
    function claimRefund() external nonReentrant {
        if (block.timestamp < deadline) revert CampaignActive();
        if (totalRaised >= goal) revert GoalReached();

        uint256 amount = contributions[msg.sender]; // Read the caller's refundable amount.
        if (amount == 0) revert NothingToRefund();

        contributions[msg.sender] = 0; // Effects: prevent a second refund before sending ETH.

        // Interaction: send the refund to the contributor's wallet.
        (bool success,) = payable(msg.sender).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit RefundClaimed(msg.sender, amount);
    }
}
