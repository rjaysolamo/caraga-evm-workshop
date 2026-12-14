# Day 3 Instructor Guide — Deploy and Interact with a Sepolia dApp

**Workshop focus:** Deploy a Solidity contract to Ethereum Sepolia, understand gas through a real testnet transaction, and connect a browser dApp with MetaMask.

**Primary project:** [Caraga EVM Workshop](https://github.com/rjaysolamo/caraga-evm-workshop)

**Primary live network:** Ethereum Sepolia (chain ID `11155111`). Use test ETH only. Never use a mainnet wallet or real funds.

## 1. Day 3 outcomes

By the end of the workshop, participants should be able to:

1. Explain the path from a browser UI to a wallet, RPC provider, EVM, and smart contract.
2. Compile and test a Solidity contract with Foundry.
3. Obtain Sepolia test ETH and configure an RPC endpoint.
4. Deploy the Crowdfunding contract to Sepolia using Foundry.
5. Inspect the deployment transaction and explain gas used, gas price, and transaction fee.
6. Connect MetaMask to Sepolia and interact with the deployed contract through the React dApp.
7. Explain why contract rules must be enforced by the smart contract, not only by the frontend.

## 2. Suggested six-hour agenda

Adjust the clock times to the event schedule. Durations total six hours, including two short breaks.

| Duration | Session | Instructor activity | Participant output |
|---:|---|---|---|
| 30 min | Welcome and environment check | Introduce wallet → frontend → RPC → EVM → contract | Working terminal and repository |
| 30 min | Contract and gas concepts | Explain deployment transactions, gas units, gas price, and fees | Can distinguish gas used from gas price |
| 60 min | Read the Crowdfunding contract | Walk through constructor, state, events, errors, contribute, withdraw, and refund | Understand the contract's state transitions |
| 15 min | Break | — | — |
| 45 min | Foundry tests | Run build/tests; inspect assertions and revert expectations | Passing local test suite |
| 45 min | Sepolia deployment | Configure RPC and test wallet; deploy and inspect receipt | Sepolia contract address and deployment transaction |
| 60 min | MetaMask + React dApp | Connect wallet, read state, contribute, inspect transaction on Etherscan | Working browser dApp |
| 15 min | Break | — | — |
| 45 min | Team challenge and troubleshooting | Assign one extension; review common errors | Completed extension or documented blocker |
| 15 min | Demo, assessment, and career pathway | Invite demos; discuss next steps and portfolio practice | Demonstrated dApp and next learning goal |

## 3. Instructor preparation checklist

Complete this before participants arrive.

### Laptop and tools

- [ ] Clone the repository and check out the latest `main`.
- [ ] Install Git, Foundry (Forge, Anvil, Cast), Node.js 22, and npm.
- [ ] Install MetaMask in the browser you will use for the demonstration.
- [ ] Create a separate test wallet with no real funds.
- [ ] Obtain Sepolia test ETH for the instructor wallet before the event.
- [ ] Create and test a Sepolia RPC endpoint with an RPC provider.
- [ ] Rehearse a complete deployment and frontend contribution on Sepolia.
- [ ] Bring a charger, adapter, and an offline copy of the repository.
- [ ] Keep the contract, frontend, terminal, and Sepolia Etherscan ready.
- [ ] Never ask students to share seed phrases or private keys.

### Run local checks first

From the repository root:

```sh
forge fmt --check
forge build --sizes
forge test -vv
```

Then check the frontend:

```sh
cd frontend
npm install
npm run typecheck
npm run build
```

A green CI run does not replace a live rehearsal with the Sepolia RPC, wallet, faucet, and explorer.

## 4. Understand the project

| Path | Purpose |
|---|---|
| `src/Crowdfunding.sol` | Solidity contract and campaign rules |
| `test/Crowdfunding.t.sol` | Foundry tests |
| `script/Deploy.s.sol` | Deployment script |
| `frontend/src/App.tsx` | React interface and contract interactions |
| `frontend/src/web3.ts` | Sepolia wagmi configuration and contract ABI |
| `docs/testnet-faucet.md` | Sepolia wallet, faucet, and RPC setup |
| `docs/frontend-dapp.md` | Student-facing frontend setup |

Explain that the contract is the source of truth. The frontend is an interface; it cannot grant permissions or override contract rules.

## 5. Compile and test before deployment

From the repository root:

```sh
forge build
forge test -vv
```

Ask participants to identify:
- A successful contribution assertion.
- A test that expects a revert.
- The test that moves time forward with `vm.warp`.
- Why the refund balance is cleared before ETH is transferred.

Tests run locally and do not spend Sepolia ETH.

## 6. Prepare a Sepolia wallet and RPC

### A. Create a dedicated test wallet

Use a new MetaMask account created specifically for this workshop. It must contain no real funds. Keep its recovery phrase private. A faucet needs only the public wallet address; never enter a recovery phrase into a faucet.

### B. Get Sepolia test ETH

Follow [Getting Free Sepolia Testnet ETH](testnet-faucet.md). Faucet eligibility and limits vary, so do this before the workshop rather than during the live session.

For a smooth classroom demo, the instructor should deploy one shared contract and have students connect their own funded test accounts to contribute. If every student deploys independently, every deployer needs enough test ETH for the deployment transaction.

### C. Configure an RPC URL

Create a Sepolia HTTPS RPC endpoint with a provider such as Alchemy or Infura. The RPC endpoint connects Foundry to Sepolia. Do not publish an API key embedded in the URL.

Create a local `.env` file in the repository root (it is ignored by Git):

```sh
touch .env
```

Add these values, using your own dedicated test wallet and RPC endpoint:

```sh
SEPOLIA_RPC_URL="https://YOUR_SEPOLIA_RPC_URL"
SEPOLIA_PRIVATE_KEY="0xYOUR_DEDICATED_TEST_WALLET_PRIVATE_KEY"
```

Load them in the current terminal:

```sh
set -a
source .env
set +a
```

Check that the variables exist without printing their contents:

```sh
test -n "$SEPOLIA_RPC_URL" && echo "Sepolia RPC configured"
test -n "$SEPOLIA_PRIVATE_KEY" && echo "Test wallet key configured"
```

Never commit `.env`, paste the private key into source code, or put it in a `VITE_*` frontend variable.

## 7. Deploy the contract to Sepolia

From the repository root, run local checks before broadcasting:

```sh
forge build
forge test -vv
```

First simulate the deployment without broadcasting:

```sh
forge script script/Deploy.s.sol:Deploy --rpc-url "$SEPOLIA_RPC_URL" --private-key "$SEPOLIA_PRIVATE_KEY"
```

Then broadcast the real testnet deployment:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --broadcast \
  --private-key "$SEPOLIA_PRIVATE_KEY"
```

The deployment script creates a campaign with a **1 ETH goal** and a **7-day duration**. Record both the deployed contract address and deployment transaction hash from Foundry's output.

Open [Sepolia Etherscan](https://sepolia.etherscan.io/) and search for the contract address or transaction hash.

## 8. Teach gas using the deployment transaction

This is the key teaching moment: deploying a contract is a transaction. The deployer pays a fee in Sepolia ETH.

Explain these terms:

| Term | Meaning |
|---|---|
| Gas | A unit measuring computational work on the EVM |
| Gas used | The amount of gas actually consumed by the transaction |
| Gas price | The price paid per unit of gas |
| Gas limit | The maximum gas the sender allows the transaction to consume |
| Transaction fee | Gas used multiplied by the effective gas price |

For an EIP-1559 transaction, the fee shown in the receipt is calculated as:

`transaction fee = gasUsed × effectiveGasPrice`

The result is denominated in wei; 1 ETH = 10^18 wei. Have students find **Gas Used**, **Gas Price**, and **Transaction Fee** on the Sepolia Etherscan transaction page. Point out that contract deployment generally consumes more gas than a simple ETH transfer because the deployment stores contract bytecode on-chain.

Optional terminal inspection (replace the placeholder with the deployment transaction hash):

```sh
cast receipt <DEPLOYMENT_TRANSACTION_HASH> --rpc-url "$SEPOLIA_RPC_URL"
```

Ask the class:
- Why did the deployer need Sepolia ETH before deployment?
- Why does a deployment use more gas than a simple transfer?
- Does a higher gas limit mean the transaction definitely spends that entire amount?
- What happens to the fee if a transaction uses more gas?

**Important distinction:** Sepolia ETH has no intended monetary value, but Sepolia transactions still consume testnet gas and require a testnet ETH balance. It is a safe environment to learn the transaction lifecycle, not a simulation with zero gas.

## 9. Connect MetaMask and the React dApp

### A. Confirm MetaMask network

Select **Sepolia** in MetaMask. Its chain ID is `11155111`. Sepolia Etherscan is [sepolia.etherscan.io](https://sepolia.etherscan.io/).

### B. Configure the frontend

From the repository root:

```sh
cd frontend
cp .env.example .env.local
```

Set `VITE_CONTRACT_ADDRESS` in `.env.local` to the contract address deployed on Sepolia. If using a provider-specific public RPC URL, set `VITE_SEPOLIA_RPC_URL` as documented in the frontend lab. Never put private keys or seed phrases in frontend environment variables.

Start the frontend:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### C. Demonstrate the user journey

1. Confirm MetaMask is on Sepolia.
2. Click Connect and approve the wallet connection.
3. Point out the campaign goal, total raised, and deadline read from the deployed contract.
4. Enter a small ETH amount and click Contribute ETH.
5. Review the transaction details in MetaMask before confirming.
6. Wait for confirmation, then inspect the transaction on Sepolia Etherscan.
7. Compare the transaction fee with the deployment transaction fee.
8. Refresh the frontend and observe the updated total raised and connected wallet contribution.

Use a small contribution amount. Each participant needs Sepolia test ETH to submit their own transaction.

**Campaign timing note:** The example campaign lasts seven days. Do not expect the creator withdrawal or contributor refund paths to become available during a same-day workshop. Use the local Foundry tests or Anvil for deadline-dependent demonstrations. Never try to manipulate time on Sepolia.

## 10. Optional local Anvil demonstration

Use Anvil only when you want to demonstrate deadline-dependent behavior quickly without waiting seven days. The Foundry tests already cover local contract behavior. Anvil time controls must never be sent to Sepolia or another public network.

Start Anvil in a separate terminal:

```sh
anvil
```

For a local-only deployment, use an Anvil private key and the local RPC URL:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --broadcast \
  --private-key <ANVIL_PRIVATE_KEY>
```

## 11. Student challenge

Let participants work in pairs. Ask each pair to complete one task and explain the result:

- **Beginner:** Calculate the transaction fee from gas used and effective gas price.
- **Frontend:** Display a clear wrong-network message and link each transaction hash to Sepolia Etherscan.
- **Contract/testing:** Add a test proving a contributor cannot claim a refund twice.
- **Contract/testing:** Add a test proving a non-creator cannot withdraw.
- **Events:** Explain how the `ContributionReceived` event could be used to show contribution history.

Require participants to state what changed, which file they edited, and how they verified it. Do not require everyone to finish every extension.

## 12. Troubleshooting

| Symptom | Likely cause | Instructor response |
|---|---|---|
| Faucet says wallet is not eligible | Provider has balance/activity rules | Try another faucet listed by Ethereum.org or use instructor's prepared test wallet |
| Wallet has no Sepolia ETH | Faucet request pending or wrong network selected | Check faucet transaction and Sepolia Etherscan |
| Foundry cannot connect | RPC URL or provider issue | Check the HTTPS RPC endpoint and provider status |
| Deployment reports insufficient funds | Not enough Sepolia ETH for gas | Request more test ETH or use instructor's prepared deployment |
| MetaMask shows wrong network | Wallet is not on Sepolia | Switch to Sepolia (chain ID 11155111) |
| Frontend shows no campaign data | Wrong contract address, RPC, or network | Verify `.env.local`, address, and Sepolia connection; restart Vite after env changes |
| Transaction reverts | Contract conditions were not met | Inspect the revert reason and contract state |
| Transaction is pending | Network or provider congestion | Check the transaction hash on Sepolia Etherscan |

## 13. Safety reminders

- Use a dedicated test wallet with no real funds.
- Never share seed phrases or private keys with the instructor, classmates, or faucet websites.
- Keep `.env` out of Git. Verify with `git status --short` before committing.
- Never put private keys or seed phrases in `VITE_*` variables; those values are exposed to browser code.
- Confirm chain ID `11155111` before signing the deployment transaction.
- Do not deploy this educational contract to Ethereum mainnet or use it with real funds.
- A passing test suite and successful deployment are not a security audit.

## 14. Assessment and talent pipeline

A participant has met the core outcome when they can:

- [ ] Explain what a wallet signs and what the RPC node does.
- [ ] Identify the Sepolia contract address and deployment transaction.
- [ ] Find gas used, gas price, and transaction fee on Sepolia Etherscan.
- [ ] Connect MetaMask to Sepolia.
- [ ] Submit a contribution and verify the updated state.
- [ ] Explain one rule enforced by the smart contract.

Suggested follow-up pathway:

1. Keep learning Solidity, EVM fundamentals, and Foundry testing.
2. Build a small dApp with a clear use case and documented contract tests.
3. Learn events, indexing, wallet UX, and frontend contract integration.
4. Practice code review, threat modeling, and secure development before handling real assets.
5. Publish a GitHub portfolio with a README, tests, deployment instructions, and a clear statement that test deployments use no real funds.

**Closing message:** A Web3 application is the complete flow between a user, wallet, application, RPC network, and contract. The Sepolia deployment makes that flow visible—including the gas cost of changing blockchain state.
