# Caraga EVM Smart Contract Workshop

Hands-on EVM smart contract development using Solidity and Foundry for the Caraga Region.

This repository is the workshop's source of truth: lecture references, guided exercises, a working crowdfunding contract, tests, and a deployment script.

## Learning outcomes

By completing the lab, participants will be able to:

- Explain the EVM account, transaction, gas, storage, memory, and calldata model.
- Read and write Solidity contracts using state variables, mappings, events, custom errors, and modifiers.
- Compile and test contracts with Foundry.
- Apply checks-effects-interactions and basic reentrancy protection.
- Deploy to a local Anvil chain and interact with a contract using Cast.

## Toolchain

- [Visual Studio Code](https://code.visualstudio.com/) — editor
- [Foundry](https://getfoundry.sh/) — Solidity development toolkit
- Forge — build and test
- Anvil — local JSON-RPC Ethereum node
- Cast — command-line contract interaction

## Requirements

Install Git, VS Code, and Foundry before the workshop. Verify the installation:

```sh
forge --version
cast --version
anvil --version
```

## Documentation

- [Running and testing the project](docs/run-and-test.md) — installation, compilation, test commands, local deployment, and troubleshooting.
- [Getting free Sepolia testnet ETH](docs/testnet-faucet.md) — wallet setup, faucet instructions, Sepolia configuration, and optional public testnet deployment.
- [Solidity code reading guide](docs/code-reading-guide.md) — comments, functions, modifiers, custom errors, events, and security patterns.
- [Frontend dApp lab](docs/frontend-dapp.md) — React, Vite, TypeScript, wagmi, viem, wallet connection, contract reads/writes, and Anvil interaction.
- [Day 3 instructor guide](docs/day-3-instructor-guide.md) — teaching plan, instructor checklist, deployment walkthrough, MetaMask integration, student challenge, and troubleshooting.
- [Workshop outline](docs/workshop-outline.md)
- [EVM glossary](docs/evm-glossary.md)

## Quick start

Clone the repository and enter its directory:

```sh
git clone https://github.com/rjaysolamo/caraga-evm-workshop.git
cd caraga-evm-workshop
```

Build and run the tests:

```sh
forge build
forge test -vv
```

## Lab: Crowdfunding

The example contract supports:

1. A fixed ETH funding goal and deadline.
2. Contributions before the deadline.
3. Creator withdrawal after the deadline if the goal is reached.
4. Contributor refunds after the deadline if the goal is not reached.

The contract uses custom errors, events, checks-effects-interactions, and a reentrancy guard. The test suite uses Foundry cheatcodes through a minimal local interface, so this repository does not require an external test library.

### Run a local blockchain

In terminal 1:

```sh
anvil
```

Keep Anvil running. It prints development accounts and private keys. These keys are for local testing only; never fund or reuse them on a public network.

### Deploy locally

In terminal 2:

```sh
forge script script/Deploy.s.sol:Deploy --rpc-url http://127.0.0.1:8545 --broadcast --private-key <ANVIL_PRIVATE_KEY>
```

Use one of the private keys printed by your local Anvil instance. Do not commit private keys or put real wallet secrets in shell history.

### Interact with the deployed contract

Set the address printed by the deployment command:

```sh
export CONTRACT_ADDRESS=<DEPLOYED_CONTRACT_ADDRESS>
```

Read public values:

```sh
cast call $CONTRACT_ADDRESS "goal()(uint256)" --rpc-url http://127.0.0.1:8545
cast call $CONTRACT_ADDRESS "deadline()(uint256)" --rpc-url http://127.0.0.1:8545
```

Contribute using an Anvil development account:

```sh
cast send $CONTRACT_ADDRESS "contribute()" --value 0.1ether --rpc-url http://127.0.0.1:8545 --private-key <ANVIL_PRIVATE_KEY>
```

## Suggested workshop sequence

### Morning — concepts and live coding

1. EVM architecture: accounts, transactions, gas, storage, memory, calldata.
2. Solidity fundamentals: types, functions, mappings, structs, arrays.
3. Contract design: events, custom errors, modifiers, and access control.
4. Security foundations: reentrancy, authorization, validation, and external calls.
5. Foundry workflow: project structure, compilation, and automated tests.

### Afternoon — guided laboratory

1. Inspect the starter project and compile it.
2. Read the crowdfunding contract and trace its state transitions.
3. Run the tests and inspect the assertions.
4. Add a feature or a test as an individual exercise.
5. Start Anvil and deploy the contract.
6. Read state and submit a contribution using Cast.
7. Connect the React frontend to the deployed contract and submit a wallet-approved transaction.

## Exercises

- Add a test proving that a contributor cannot claim a refund twice.
- Add a test proving that the creator cannot withdraw when the goal is not reached.
- Add a view function that returns the remaining time while the campaign is active.
- Discuss how the contract should behave if the creator is a contract that rejects ETH.
- Review the state changes before every external call.

## Frontend dApp lab

The `frontend/` directory contains a React + Vite + TypeScript application using wagmi and viem. Participants can connect an injected wallet, read campaign state, contribute ETH, and invoke the creator withdrawal or refund functions against a local Anvil deployment. See [Frontend dApp lab](docs/frontend-dapp.md) for setup instructions.

For the Day 3 teaching sequence, use the [Day 3 instructor guide](docs/day-3-instructor-guide.md).

## Important security note

This is an educational workshop project, not production-ready crowdfunding software. It has not undergone an independent security audit. Do not deploy it with real funds. Production systems need a threat model, comprehensive testing, audit, operational controls, and careful review of edge cases.

## License

MIT
