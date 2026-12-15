# Caraga EVM Smart Contract Workshop

Hands-on EVM smart contract development using Solidity and Foundry for the Caraga Region.

This repository is the workshop's source of truth: lecture references, guided exercises, a working crowdfunding contract, tests, and a deployment script.

## Learning outcomes

By completing the lab, participants will be able to:

- Explain the EVM account, transaction, gas, storage, memory, and calldata model.
- Read and write Solidity contracts using state variables, mappings, events, custom errors, and modifiers.
- Compile and test contracts with Foundry.
- Deploy a contract to Ethereum Sepolia and inspect its transaction fee.
- Connect a wallet to a React dApp and submit a testnet transaction.
- Apply checks-effects-interactions and basic reentrancy protection.

## Toolchain

- [Visual Studio Code](https://code.visualstudio.com/) — editor
- [Foundry](https://getfoundry.sh/) — Solidity development toolkit
- Forge — build and test
- Anvil — local JSON-RPC Ethereum node for local tests
- Cast — command-line contract interaction
- MetaMask — wallet connection and transaction signing

## Requirements

Install Git, VS Code, and Foundry before the workshop.

### Install Foundry on macOS (zsh)

If your terminal prints `zsh: command not found: forge`, `cast`, or `anvil`, Foundry is either not installed or its binaries are not available in your shell's `PATH`.

1. Open the macOS Terminal (or VS Code's integrated terminal).
2. Install Foundry using the official installer:

   ```sh
   curl -L https://foundry.paradigm.xyz | bash
   ```

3. Restart the terminal so the Foundry environment changes are loaded. If you prefer not to restart, reload your zsh configuration:

   ```sh
   source ~/.zshrc
   ```

4. Install the Foundry tools:

   ```sh
   foundryup
   ```

5. Verify that all three commands are available:

   ```sh
   forge --version
   cast --version
   anvil --version
   ```

If `foundryup` is still reported as `command not found`, close and reopen Terminal, then run `foundryup` again. If `forge`, `cast`, or `anvil` is still not found after installation, check that Foundry's binary directory (`~/.foundry/bin`) is on your `PATH`. Add this line to `~/.zshrc`, then reload the file:

```sh
echo 'export PATH="$HOME/.foundry/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### Install Foundry on Linux

Run the official installer, load your shell configuration, and install the tools:

```sh
curl -L https://foundry.paradigm.xyz | bash
source ~/.bashrc
foundryup
```

If you use a shell other than Bash, reload that shell's configuration instead.

### Install Foundry on Windows using PowerShell

**Important:** Foundry's official `foundryup` installer does not run directly in PowerShell or Command Prompt. On Windows, use **WSL 2 (recommended)** or Git Bash. The steps below use PowerShell to install WSL, then install Foundry inside Ubuntu.

1. Open **PowerShell as Administrator**.
2. Install WSL 2 with Ubuntu:

   ```powershell
   wsl --install -d Ubuntu
   ```

3. Restart Windows if prompted. Open **Ubuntu** from the Start menu and create your Linux username and password when asked.
4. In the Ubuntu terminal, install Foundry:

   ```sh
   curl -L https://foundry.paradigm.xyz | bash
   source ~/.bashrc
   foundryup
   ```

5. Verify the tools inside the Ubuntu terminal:

   ```sh
   forge --version
   cast --version
   anvil --version
   ```

6. Clone and build the workshop inside Ubuntu:

   ```sh
   git clone https://github.com/rjaysolamo/caraga-evm-workshop.git
   cd caraga-evm-workshop
   forge build
   forge test -vv
   ```

7. (Optional) Use the project in VS Code: install the **WSL** extension, open the Ubuntu terminal in the project directory, and run:

   ```sh
   code .
   ```

   VS Code will open the project using its WSL environment. Run Foundry commands in the WSL terminal, not in a regular PowerShell terminal.

**Alternative:** You can install [Git for Windows](https://git-scm.com/downloads/win), open **Git Bash**, and follow the macOS/Linux Foundry installer commands there. Do not paste the Linux `source ~/.bashrc` command into PowerShell.

For details, see the [official Foundry installation guide](https://getfoundry.sh/introduction/installation/).

### Build and test the workshop

After installation, clone the repository and run the commands from its root directory:

```sh
git clone https://github.com/rjaysolamo/caraga-evm-workshop.git
cd caraga-evm-workshop
forge build
forge test -vv
```


## Documentation

- [Running and testing the project](docs/run-and-test.md) — installation, compilation, test commands, local deployment, and troubleshooting.
- [Getting free Sepolia testnet ETH](docs/testnet-faucet.md) — wallet setup, faucet instructions, Sepolia configuration, and testnet deployment.
- [VS Code: free Sepolia ETH and deployment](docs/vscode-sepolia-setup.md) — install the Solidity extension, request faucet ETH, configure `.env`, verify the Sepolia chain ID, and deploy from VS Code's integrated terminal.
- [Solidity code reading guide](docs/code-reading-guide.md) — comments, functions, modifiers, custom errors, events, and security patterns.
- [Frontend dApp lab](docs/frontend-dapp.md) — React, Vite, TypeScript, wagmi, viem, MetaMask, Sepolia contract reads/writes, and gas inspection.
- [Day 3 instructor guide](docs/day-3-instructor-guide.md) — teaching plan, instructor checklist, Sepolia deployment, gas walkthrough, MetaMask integration, student challenge, and troubleshooting.
- [Workshop outline](docs/workshop-outline.md)
- [EVM glossary](docs/evm-glossary.md)

## Quick start

Clone the repository and enter its directory:

```sh
git clone https://github.com/rjaysolamo/caraga-evm-workshop.git
cd caraga-evm-workshop
```

Build and run the tests locally:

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

## Deploy to Ethereum Sepolia

The Day 3 public-network exercise uses Ethereum Sepolia (chain ID `11155111`). Participants need a dedicated test wallet, Sepolia test ETH, and a Sepolia RPC endpoint. Follow [Getting Free Sepolia Testnet ETH](docs/testnet-faucet.md) and the [Day 3 instructor guide](docs/day-3-instructor-guide.md).

The deployment command is:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --broadcast \
  --private-key "$SEPOLIA_PRIVATE_KEY"
```

Use only a disposable test wallet with no real funds. Keep credentials in a local ignored `.env` file; never commit private keys or seed phrases. Inspect the deployment transaction on [Sepolia Etherscan](https://sepolia.etherscan.io/).

## Day 3: Sepolia live deployment and gas demonstration

The hands-on Day 3 workshop uses **Ethereum Sepolia** (chain ID `11155111`) so participants can observe real EVM transactions and gas fees without using real-money ETH.

### Recommended classroom flow

1. The instructor deploys the Crowdfunding contract to Sepolia before the session and shares the contract address.
2. Participants request Sepolia test ETH using their own dedicated test wallets.
3. Participants connect MetaMask to Sepolia and open the React dApp.
4. Each participant submits a small contribution to the shared campaign.
5. Open the deployment and contribution transactions on [Sepolia Etherscan](https://sepolia.etherscan.io/).
6. Compare the gas used, effective gas price, and transaction fee for deployment versus contribution.

This approach lets everyone experience a real public-testnet transaction without requiring every participant to pay the deployment fee. Each participant still needs test ETH to send their own contribution transaction.

### Understand the gas fee

For an EIP-1559 transaction, the transaction fee is:

`transaction fee = gasUsed × effectiveGasPrice`

- **Gas used:** the amount of EVM computation consumed.
- **Effective gas price:** the price paid per unit of gas.
- **Gas limit:** the maximum gas the sender allows the transaction to consume.
- **Transaction fee:** the amount paid by the sender, denominated in ETH (or test ETH on Sepolia).

Ask participants to find **Gas Used**, **Gas Price**, and **Transaction Fee** on Etherscan. Contract deployment usually consumes more gas than a simple ETH transfer because the deployment stores contract bytecode on-chain.

**Important:** Sepolia ETH has no intended monetary value, but Sepolia transactions still consume gas and require a testnet ETH balance. It is a public testnet, not a zero-gas simulation.

### Useful Sepolia resources

- [Alchemy Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia) — request Sepolia test ETH.
- [Ethereum.org testnet documentation](https://ethereum.org/developers/docs/networks/) — network and testnet information.
- [Sepolia Etherscan](https://sepolia.etherscan.io/) — inspect deployments, transactions, gas used, and transaction fees.
- [Day 3 instructor guide](docs/day-3-instructor-guide.md) — complete deployment walkthrough, teaching notes, and troubleshooting.

Use a dedicated test wallet with no real funds. Never share seed phrases or private keys, and never deploy this educational contract to Ethereum mainnet.

## Local Anvil

Anvil remains useful for local tests and deadline-dependent demonstrations that should not wait seven days.

Start Anvil in terminal 1:

```sh
anvil
```

Keep it running. It prints disposable development accounts and private keys. These keys are for local testing only; never fund or reuse them on a public network.

In terminal 2, deploy locally:

```sh
forge script script/Deploy.s.sol:Deploy --rpc-url http://127.0.0.1:8545 --broadcast --private-key <ANVIL_PRIVATE_KEY>
```

## Suggested workshop sequence

1. Inspect the starter project and compile it.
2. Read the crowdfunding contract and trace its state transitions.
3. Run the tests and inspect the assertions.
4. Configure a Sepolia test wallet and request test ETH.
5. Deploy the contract to Sepolia using Foundry.
6. Inspect gas used, gas price, and transaction fee on Sepolia Etherscan.
7. Connect MetaMask and the React frontend to the deployed contract.
8. Submit a contribution and inspect its transaction receipt.

## Exercises

- Calculate the transaction fee from gas used and effective gas price.
- Compare deployment gas with contribution transaction gas.
- Add a test proving that a contributor cannot claim a refund twice.
- Add a test proving that the creator cannot withdraw when the goal is not reached.
- Add a view function that returns the remaining time while the campaign is active.
- Discuss how the contract should behave if the creator is a contract that rejects ETH.
- Review the state changes before every external call.

## Frontend dApp lab

The `frontend/` directory contains a React + Vite + TypeScript application using wagmi and viem. It connects an injected wallet, reads campaign state, contributes Sepolia test ETH, and links transactions to Sepolia Etherscan. See [Frontend dApp lab](docs/frontend-dapp.md) for setup instructions.

For the Day 3 teaching sequence, use the [Day 3 instructor guide](docs/day-3-instructor-guide.md).

## Important security note

This is an educational workshop project, not production-ready crowdfunding software. It has not undergone an independent security audit. Do not deploy it with real funds. Production systems need a threat model, comprehensive testing, audit, operational controls, and careful review of edge cases.

## License

MIT
