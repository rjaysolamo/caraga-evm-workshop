# EVM Quick Reference

| Term | Meaning |
|---|---|
| EVM | Deterministic execution environment for Ethereum-compatible smart contracts |
| Account | Externally owned account or contract account |
| Transaction | Signed request that can change blockchain state |
| Gas | Metering unit for computation and resource use |
| Storage | Persistent contract state |
| Memory | Temporary, transaction-scoped working data |
| Calldata | Read-only input data for an external call |
| ABI | Standard interface describing how to encode/decode contract calls |
| Event | Log emitted by a contract for off-chain consumers |
| Revert | Abort execution and roll back state changes |
| Anvil | Foundry's local Ethereum development node |
| Forge | Foundry's build, test, and deployment tool |
| Cast | Foundry's command-line tool for RPC and contract interaction |

## Important Solidity distinctions

- `storage`: persistent state.
- `memory`: temporary mutable data.
- `calldata`: read-only external function input.
- `msg.sender`: immediate caller.
- `msg.value`: ETH attached to the current call.
- `block.timestamp`: timestamp of the current block; do not use it as a precise clock.
