# Frontend Lab — Build a Wallet-Connected dApp

This lab connects the Solidity crowdfunding contract to a browser application. Participants will use **React + Vite + TypeScript** for the interface, **wagmi** for wallet and contract hooks, and **viem** for Ethereum-compatible types and utilities.

The starter frontend is in `frontend/`. It connects to a browser-injected wallet (such as MetaMask), reads campaign state, and sends contribution, withdrawal, and refund transactions.

## Architecture

```text
Browser UI (React)
       |
       v
wagmi hooks + viem
       |
       v
Injected wallet (MetaMask)
       |
       v
JSON-RPC provider
       |
       v
Anvil (local EVM, chain ID 31337)
       |
       v
Crowdfunding.sol
```

- React renders the user interface.
- Vite runs the local development server and builds static assets.
- wagmi manages wallet connection, account state, reads, writes, and transaction receipts.
- viem supplies Ethereum types, ABI encoding, and utilities.
- MetaMask asks the user to approve account access and each transaction.
- Anvil provides a disposable local Ethereum network for the exercise.

## Prerequisites

- Complete the contract deployment steps in [Running and Testing](run-and-test.md).
- Node.js 20.19+ or 22.12+ and npm.
- MetaMask or another EIP-1193 injected wallet.
- Anvil running locally at `http://127.0.0.1:8545`.

## 1. Start Anvil

In terminal 1:

```sh
anvil
```

Keep this process running. Anvil prints development accounts and private keys. These keys are for local testing only.

## 2. Deploy the contract

In terminal 2, from the repository root, deploy using one of the private keys printed by your own Anvil process:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --broadcast \
  --private-key <ANVIL_PRIVATE_KEY>
```

Copy the deployed contract address from the output.

## 3. Configure the wallet

In MetaMask:

1. Add a network named **Anvil Local**.
2. RPC URL: `http://127.0.0.1:8545`.
3. Chain ID: `31337`.
4. Currency symbol: `ETH`.
5. Import one of the private keys printed by your local Anvil process.

**Never import a real wallet or use a mainnet account for this lab.** Anvil's local accounts and funds are disposable.

## 4. Configure and start the frontend

```sh
cd frontend
cp .env.example .env.local
```

Edit `.env.local` and set `VITE_CONTRACT_ADDRESS` to the address deployed in step 2.

Install dependencies and start the development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## 5. Interact with the contract

1. Click **Connect** and approve the wallet connection.
2. Confirm the wallet is on Anvil Local (chain ID 31337).
3. Read the funding goal, amount raised, deadline, and your contribution.
4. Enter an ETH amount and click **Contribute ETH**.
5. Approve the transaction in the wallet.
6. Refresh the displayed state and inspect the updated total.
7. After the deadline, try the creator withdrawal or contributor refund using accounts that satisfy the contract rules.

The smart contract remains the authority. The frontend does not bypass access control or campaign rules. A transaction that violates the contract's conditions will revert.

## 6. Build and type-check

From `frontend/`:

```sh
npm run typecheck
npm run build
```

## Learning exercises

- Display the connected wallet address and network.
- Show a clear message when the wallet is on the wrong network.
- Add a progress bar using `totalRaised / goal`.
- Display contribution history by reading contract events.
- Disable actions when the campaign state makes them invalid.
- Show the transaction hash and link to a block explorer when using a public testnet.
- Add a test that verifies a rejected transaction leaves the displayed state unchanged.

## Security and teaching notes

- Never place private keys, seed phrases, or API secrets in frontend source code or `VITE_*` variables. Vite exposes `VITE_*` values to the browser.
- The frontend can be modified by a user. Enforce authorization, validation, and business rules in the smart contract.
- Always ask the wallet to sign transactions; do not collect or store wallet secrets.
- This app targets local Anvil only. Do not use real funds or deploy this educational contract to mainnet.
- A successful frontend build does not prove the smart contract is secure. Review and test contract behavior separately.
