# Solidity Code Reading Guide

This guide explains the Solidity syntax and design choices in the workshop code. Read it with [Crowdfunding.sol](../src/Crowdfunding.sol), [Crowdfunding.t.sol](../test/Crowdfunding.t.sol), and [Deploy.s.sol](../script/Deploy.s.sol).

## What is a modifier?

A **modifier** is reusable code attached to a function. It can check permissions, validate conditions, or run setup/cleanup logic around a function body.

Example:

```solidity
modifier nonReentrant() {
    if (locked) revert ReentrantCall();
    locked = true;
    _;
    locked = false;
}
```

- `modifier nonReentrant()` declares a reusable modifier named `nonReentrant`.
- `locked` is a state variable indicating whether a protected function is already executing.
- `if (locked) revert ReentrantCall();` rejects a nested call while the lock is active.
- `locked = true;` activates the lock before the function body runs.
- `_;` is the placeholder where Solidity executes the decorated function's body.
- `locked = false;` runs after the body completes successfully. If execution reverts, the whole transaction rolls back, including the lock update.

When a function is declared as `function withdraw() external nonReentrant`, the modifier wraps its body. This helps prevent a recipient from calling back into a protected function during an ETH transfer.

## Common Solidity keywords

| Keyword / concept | Meaning |
|---|---|
| `contract` | Declares a smart contract deployed on an EVM chain. |
| `constructor` | Runs once when the contract is deployed. |
| `external` | Function can be called from outside the contract. |
| `public` | Allows external reads/calls and internal access. |
| `private` | Restricts direct access to this contract; it does not make blockchain data secret. |
| `payable` | Allows a function or address to receive ETH. |
| `immutable` | Set during construction and cannot be changed afterward. |
| `constant` | Compile-time fixed value. |
| `mapping` | Key-value data structure, used here to track contributor balances. |
| `msg.sender` | Address that called the current function. |
| `msg.value` | Amount of wei sent with the current call. |
| `block.timestamp` | Current block timestamp, used for deadline checks. |
| `address(this).balance` | ETH balance held by this contract. |
| `emit` | Writes an event to transaction logs. |
| `revert` | Stops execution and rolls back state changes in the transaction. |
| `call` | Low-level external call; here it sends ETH and returns a success flag. |

## Custom errors

Custom errors such as `NotCreator()` and `CampaignEnded()` explain why a transaction failed. They are declared with `error` and triggered using `revert ErrorName();`. Tests can assert the exact error selector.

## Events

Events such as `ContributionReceived` and `RefundClaimed` write structured information into transaction logs. Frontends, explorers, and indexers can monitor these logs. Events do not replace contract storage.

## Checks-effects-interactions

A common security pattern for external calls:

1. **Checks:** validate permissions and business rules.
2. **Effects:** update contract state.
3. **Interactions:** call an external contract or transfer ETH.

The refund function clears the contributor's recorded amount before sending ETH. The withdrawal function marks funds as withdrawn before sending ETH. The `nonReentrant` modifier provides an additional guard.

## Re-entrancy

Re-entrancy can happen when a contract calls an external address and that recipient calls back into the original contract before the first call finishes. If state has not been updated safely, the callback may repeat an operation. The lock in `nonReentrant` blocks entry into protected functions while another protected call is active.

## Foundry test cheatcodes

The test file declares a small `Vm` interface for Foundry's built-in cheatcodes:

- `vm.deal(account, amount)`: sets an account's ETH balance for testing.
- `vm.warp(timestamp)`: changes the simulated block timestamp.
- `vm.prank(sender)`: makes the next call appear to come from a chosen address.
- `vm.expectRevert(selector)`: expects the next call to revert with a specific error.

These are test-environment tools, not functions available to deployed contracts.

## ETH denominations

- 1 ether = 10^18 wei.
- 1 gwei = 10^9 wei.
- `1 ether` in Solidity is a denomination literal that evaluates to the equivalent wei amount.
