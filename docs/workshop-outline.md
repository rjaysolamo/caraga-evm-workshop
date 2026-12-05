# Day 2 — EVM Smart Contract Development

## Morning: concepts and instructor-led coding

| Duration | Topic |
|---|---|
| 20 min | EVM development workflow and architecture |
| 40 min | Accounts, transactions, gas, storage, memory, calldata |
| 45 min | Solidity types, functions, mappings, structs, arrays |
| 10 min | Break |
| 45 min | Events, custom errors, modifiers, access control |
| 45 min | Security foundations: reentrancy, validation, authorization |
| 35 min | Foundry project structure, build, and test demonstration |

## Afternoon: guided development lab

| Duration | Activity | Participant output |
|---|---|---|
| 20 min | Toolchain and repository setup | Foundry project builds |
| 40 min | Explore the crowdfunding contract | Understand state and functions |
| 40 min | Extend the contract or tests | One completed feature/test |
| 10 min | Break | |
| 40 min | Test and debug | Passing Forge test suite |
| 30 min | Deploy to Anvil | Local contract address |
| 30 min | Interact with Cast | Read state and submit a transaction |

## Teaching approach

- Explain one concept, demonstrate it, then let participants apply it.
- Keep the starter code small and build incrementally.
- Ask participants to predict state changes before running transactions.
- Use tests to teach expected behavior and edge cases.
- Keep public testnet deployment optional; the core learning outcome must work offline on Anvil.

## Completion criteria

Each participant should compile the project, run the test suite, deploy to Anvil, and successfully read contract state or submit a local transaction.
