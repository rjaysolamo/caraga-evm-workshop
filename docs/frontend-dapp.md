# Frontend Lab — Build a Sepolia Wallet-Connected dApp

This lab connects the Solidity crowdfunding contract to a browser application. Participants use **React + Vite + TypeScript** for the interface, **wagmi** for wallet and contract hooks, and **viem** for Ethereum-compatible types and utilities.

The frontend targets **Ethereum Sepolia** (chain ID `11155111`). Students connect MetaMask, read campaign state, send a contribution with Sepolia test ETH, and inspect the transaction fee on Sepolia Etherscan.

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
Sepolia JSON-RPC provider
       |
       v
Ethereum Sepolia (chain ID 11155111)
       |
       v
Crowdfunding.sol
```

- React renders the user interface.
- Vite runs the local development server and builds static assets.
- wagmi manages wallet connection, account state, reads, writes, and transaction receipts.
- viem supplies Ethereum types, ABI encoding, and utilities.
- MetaMask asks the user to approve account access and each transaction.
- Sepolia is a public Ethereum testnet. Transactions consume gas paid with Sepolia test ETH, which has no intended monetary value.

## Prerequisites

- Complete [Getting Free Sepolia Testnet ETH](testnet-faucet.md).
- Deploy the contract to Sepolia by following the [Day 3 instructor guide](day-3-instructor-guide.md).
- Node.js 20.19+ or 22.12+ and npm.
- MetaMask or another EIP-1193 injected wallet.
- A Sepolia contract address and an HTTPS Sepolia RPC URL.

## 1. Configure the wallet

In MetaMask, select **Sepolia**. If it is not visible, enable test networks in MetaMask settings.

| Setting | Value |
|---|---|
| Network | Ethereum Sepolia |
| Chain ID | `11155111` |
| Currency symbol | `ETH` |
| Block explorer | [Sepolia Etherscan](https://sepolia.etherscan.io/) |

Use a dedicated test wallet with no real funds. Never share its recovery phrase or private key.

## 2. Configure the frontend

From the repository root:

```sh
cd frontend
cp .env.example .env.local
```

Edit `.env.local`:

```sh
VITE_CONTRACT_ADDRESS=0xYourDeployedSepoliaContractAddress
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

Replace the contract address with the address deployed on Sepolia. The example RPC URL is a public endpoint and may be rate-limited; you can replace it with your provider's Sepolia HTTPS endpoint.

**Never put private keys, recovery phrases, or wallet secrets in `.env.local` or any `VITE_*` variable.** Vite exposes frontend environment values to browser code. An RPC provider URL may contain a provider API key, so follow that provider's restrictions and avoid publishing it.

Install dependencies and start the development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## 3. Interact with the contract

1. Confirm MetaMask is on Sepolia (chain ID 11155111).
2. Click **Connect** and approve the wallet connection.
3. Read the funding goal, amount raised, deadline, and your contribution.
4. Enter a small amount of ETH and click **Contribute ETH**.
5. Review the transaction and estimated gas fee in MetaMask before confirming.
6. Wait for confirmation.
7. Open the transaction link shown in the dApp or search the transaction hash on [Sepolia Etherscan](https://sepolia.etherscan.io/).
8. Find **Gas Used**, **Gas Price**, and **Transaction Fee**.
9. Refresh the dApp and compare the updated total raised and your contribution.

Every state-changing transaction consumes gas. The sender pays the transaction fee in Sepolia ETH. The test ETH has no intended real-world value, but it lets students see a real public testnet transaction and fee.

## 4. Understand the transaction fee

For an EIP-1559 transaction:

`transaction fee = gasUsed × effectiveGasPrice`

- **Gas used** is the amount of EVM computation consumed.
- **Effective gas price** is the price paid per gas unit.
- **Gas limit** is the maximum amount of gas the sender permits the transaction to consume.
- The resulting fee is denominated in wei (1 ETH = 10^18 wei).

Contract deployment usually consumes more gas than a simple ETH transfer because the deployment transaction stores contract bytecode on-chain. Ask students to compare the deployment fee with a contribution transaction fee.

## 5. Campaign timing and contract rules

The deployment script creates a campaign with a **1 ETH goal** and a **7-day duration**. The contract enforces creator authorization, campaign deadline, goal, withdrawal, and refund rules.

Do not expect withdrawal or refund to be available during a same-day workshop: the deadline is seven days after deployment. Use Foundry tests or a local Anvil deployment for quick demonstrations of deadline-dependent paths. Never try to manipulate time on Sepolia.

## 6. Build and type-check

From `frontend/`:

```sh
npm run typecheck
npm run build
```

## Learning exercises

- Display the connected wallet address and Sepolia network status.
- Show a clear message when the wallet is on the wrong network.
- Add a progress bar using `totalRaised / goal`.
- Display contribution history by reading contract events.
- Show transaction hashes with Sepolia Etherscan links.
- Compare the gas used and transaction fee for deployment versus contribution.
- Explain why the frontend cannot bypass contract authorization or campaign rules.

## Security and teaching notes

- Never place private keys, seed phrases, or wallet secrets in frontend source code or `VITE_*` variables.
- Use a dedicated test wallet with no real funds.
- Verify the wallet is on Sepolia before signing.
- The frontend can be modified by a user. Enforce authorization, validation, and business rules in the smart contract.
- Always ask the wallet to sign transactions; do not collect or store wallet secrets.
- This is an educational contract, not production-ready software. Do not deploy it with real funds.
- A successful frontend build does not prove the smart contract is secure. Review and test contract behavior separately.
