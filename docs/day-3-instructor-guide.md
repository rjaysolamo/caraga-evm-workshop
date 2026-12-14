# Day 3 Instructor Guide — Build and Deploy a Web3 dApp

**Workshop focus:** Smart contract deployment, wallet integration, frontend-to-contract interaction, and Web3 developer pathways.

**Primary project:** [Caraga EVM Workshop](https://github.com/rjaysolamo/caraga-evm-workshop)

**Teaching rule:** Keep the core lab on a local Anvil chain. Do not ask participants to use real funds, mainnet wallets, or disclose seed phrases/private keys.

## 1. Day 3 outcomes

By the end of the workshop, each participant or pair should be able to:

1. Explain the path from a browser UI to a wallet, JSON-RPC provider, EVM, and smart contract.
2. Compile and test a Solidity contract with Foundry.
3. Start Anvil and deploy the Crowdfunding contract locally.
4. Read contract state and submit a transaction with Cast.
5. Connect MetaMask to Anvil and connect the React dApp using wagmi.
6. Read contract data and submit a wallet-approved contribution from the frontend.
7. Explain why authorization and business rules must be enforced by the contract, not only by the UI.

## 2. Suggested six-hour agenda

Adjust the clock times to the event schedule. The durations below total six hours, including two short breaks.

| Duration | Session | Instructor activity | Participant output |
|---:|---|---|---|
| 30 min | Welcome and environment check | Introduce the end-to-end dApp architecture; check tools and repo access | Working terminal and repository |
| 30 min | Smart contract deployment recap | Explain source, bytecode, deployment transaction, address, and ABI | Can identify the contract address and ABI |
| 60 min | Read the Crowdfunding contract | Walk through constructor, state, mappings, events, errors, contribute, withdraw, and refund | Can explain the contract's main state transitions |
| 15 min | Break | — | — |
| 45 min | Foundry tests | Run build/tests; inspect assertions and revert expectations | Passing local test suite |
| 45 min | Anvil + Cast lab | Start local chain, deploy, read state, and send a contribution | Local deployment address and transaction |
| 60 min | Wallet-connected frontend | Configure MetaMask, set frontend env, connect wallet, read state, and contribute | Working browser dApp |
| 15 min | Break | — | — |
| 45 min | Team challenge and troubleshooting | Assign one small extension; review common errors | Completed extension or documented blocker |
| 15 min | Demo, assessment, and career pathway | Invite demos; discuss next steps and portfolio-quality practice | Demonstrated dApp and next learning goal |

## 3. Instructor preparation checklist

Complete this before participants arrive.

### Laptop and tools

- [ ] Clone the repository and check out the latest `main`.
- [ ] Install Git, Foundry (Forge, Anvil, Cast), Node.js 22, and npm.
- [ ] Install MetaMask in the browser you will use for the demonstration.
- [ ] Confirm the venue network allows local development and the Vite development server.
- [ ] Bring a USB-C/HDMI adapter, charger, and an offline copy of the repository.
- [ ] Keep the frontend and contract source open in your editor.
- [ ] Prepare a second browser profile or a second wallet account for the contributor role.
- [ ] Never use a personal wallet with real funds for the exercise.

### Run the checks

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

Run these successfully on your own machine before teaching. The repository CI checks the Solidity build/tests and frontend typecheck/build, but a green CI run does not replace a live rehearsal with MetaMask and Anvil.

## 4. Live demonstration: contract and local chain

### A. Explain the project structure

| Path | Purpose |
|---|---|
| `src/Crowdfunding.sol` | Solidity contract and campaign rules |
| `test/Crowdfunding.t.sol` | Foundry tests |
| `script/Deploy.s.sol` | Deployment script |
| `frontend/src/App.tsx` | React user interface and contract interactions |
| `frontend/src/web3.ts` | Anvil chain, wagmi configuration, and contract ABI |
| `docs/frontend-dapp.md` | Student-facing frontend setup |

Explain that the contract is the source of truth. The frontend is only an interface; it cannot grant permissions or override contract rules.

### B. Compile and test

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

### C. Start Anvil

Open terminal 1:

```sh
anvil
```

Keep it running. It prints disposable development accounts and private keys. Use only keys printed by this local Anvil process.

### D. Deploy the contract

Open terminal 2 at the repository root. Copy a private key from the current Anvil output and use it only for this local chain:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --broadcast \
  --private-key <ANVIL_PRIVATE_KEY>
```

The deployment script creates a campaign with a **1 ETH goal** and a **7-day duration**. Copy the deployed address from the command output:

```sh
export CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT_ADDRESS
```

Read state:

```sh
cast call "$CONTRACT_ADDRESS" "goal()(uint256)" --rpc-url http://127.0.0.1:8545
cast call "$CONTRACT_ADDRESS" "totalRaised()(uint256)" --rpc-url http://127.0.0.1:8545
cast call "$CONTRACT_ADDRESS" "deadline()(uint256)" --rpc-url http://127.0.0.1:8545
```

### E. Send a contribution with Cast

Use a different Anvil account as the contributor:

```sh
cast send "$CONTRACT_ADDRESS" "contribute()" \
  --value 0.1ether \
  --rpc-url http://127.0.0.1:8545 \
  --private-key <ANVIL_CONTRIBUTOR_PRIVATE_KEY>
```

Read `totalRaised()` again and compare the value. Explain that a transaction changes state and requires a signature, while a read-only call does not.

## 5. Live demonstration: MetaMask and frontend

Follow the detailed student guide in [Frontend dApp Lab](frontend-dapp.md).

### A. Configure MetaMask

Add a custom network:

| Setting | Value |
|---|---|
| Network name | Anvil Local |
| RPC URL | `http://127.0.0.1:8545` |
| Chain ID | `31337` |
| Currency symbol | `ETH` |

Import only a disposable private key printed by the local Anvil process. For the creator action, connect the account that deployed the contract. For contribution/refund exercises, use a separate Anvil account.

### B. Configure the frontend

From the repository root:

```sh
cd frontend
cp .env.example .env.local
```

Set `VITE_CONTRACT_ADDRESS` in `.env.local` to the deployed contract address. Then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### C. Demonstrate the user journey

1. Click Connect and approve the wallet connection.
2. Confirm MetaMask is on Anvil Local (chain ID 31337).
3. Point out the campaign goal, total raised, and deadline read from the contract.
4. Enter a small ETH amount and click Contribute ETH.
5. Approve the transaction in MetaMask.
6. Wait for confirmation and click Refresh state.
7. Compare the new total raised and the connected wallet's contribution.
8. Show the creator and refund actions, then explain their contract-enforced conditions.

**Important timing note:** The deployed example campaign lasts seven days. Do not promise that withdrawal or refund will be available immediately. For a quick local-only demonstration of those paths, use Anvil time controls as described below.

## 6. Demonstrating withdrawal and refund without waiting seven days

These are optional instructor demonstrations. They change time on the local Anvil chain only.

### Successful campaign — creator withdrawal

1. Deploy a fresh campaign.
2. Contribute at least 1 ETH in total (the goal configured by the deployment script).
3. Advance local chain time beyond the deadline:

```sh
cast rpc evm_increaseTime 604801 --rpc-url http://127.0.0.1:8545
cast rpc evm_mine --rpc-url http://127.0.0.1:8545
```

4. Connect the creator account in MetaMask and click Creator withdraw.
5. Refresh state and observe that the contract balance is zero and funds are marked withdrawn.

### Unsuccessful campaign — contributor refund

1. Deploy another fresh campaign.
2. Contribute less than 1 ETH from a contributor account.
3. Advance time beyond the deadline using the same two RPC commands.
4. Connect the contributing account and click Claim refund.
5. Refresh state and observe that the contributor's recorded contribution is cleared.

Use a fresh deployment for each scenario. Once time is advanced, the local chain timestamp does not move backwards. Do not use these time-control commands on a public network.

## 7. Student challenge

Let participants work in pairs. Ask each pair to complete one task and explain the result:

- **Beginner:** Add a visible progress indicator based on total raised divided by the goal.
- **Frontend:** Display a clearer wrong-network message and disable transaction actions on the wrong chain.
- **Contract/testing:** Add a test proving a contributor cannot claim a refund twice.
- **Contract/testing:** Add a test proving a non-creator cannot withdraw.
- **Events:** Explain how the `ContributionReceived` event could be used to show contribution history.

Require participants to state what changed, which file they edited, and how they verified it. Do not require everyone to finish every extension.

## 8. Troubleshooting quick reference

| Symptom | Likely cause | Instructor response |
|---|---|---|
| `forge: command not found` | Foundry is not installed or shell path is stale | Install Foundry, run `foundryup`, reopen terminal |
| Connection refused on port 8545 | Anvil is not running | Start Anvil and keep its terminal open |
| Deployment fails | Wrong key, wrong RPC URL, or Anvil restarted | Use a key from the current Anvil session and redeploy |
| Frontend shows no campaign data | Contract address missing/incorrect or chain unavailable | Check `.env.local`, restart Vite after env changes, verify Anvil |
| MetaMask shows wrong network | Wallet is not on chain ID 31337 | Switch to Anvil Local |
| Wallet connection button is missing | No injected wallet extension is available | Install/enable MetaMask or use another supported injected wallet |
| Transaction reverts | Contract conditions were not met | Read the revert message and inspect creator, deadline, goal, and contribution |
| Frontend does not show the latest value | Reads have not been refreshed | Click Refresh state after the receipt confirms |
| Port 5173 is busy | Another Vite process is running | Stop the other process or use the alternate URL Vite prints |

## 9. Safety reminders

- Anvil accounts and balances are disposable local development data.
- Never ask students to share seed phrases or private keys.
- Never paste a personal wallet key into a terminal, source file, or `.env.local`.
- Never put private keys or seed phrases in `VITE_*` variables; Vite exposes those values to browser code.
- Do not deploy this educational contract with real funds.
- A passing test suite and a successful frontend build are not a security audit.

## 10. Assessment and talent pipeline

Use a short practical check rather than a long written exam.

A participant has met the core outcome when they can:

- [ ] Explain what a wallet signs and what the RPC node does.
- [ ] Identify the deployed contract address.
- [ ] Read `totalRaised()` from the local chain.
- [ ] Connect MetaMask to Anvil Local.
- [ ] Submit a contribution and verify the updated state.
- [ ] Explain one rule enforced by the smart contract.

Suggested follow-up pathway:

1. Keep learning Solidity, EVM fundamentals, and Foundry testing.
2. Build a small dApp with a clear use case and documented contract tests.
3. Learn events, indexing, wallet UX, and frontend contract integration.
4. Practice code review, threat modeling, and secure development before handling real assets.
5. Publish a clean GitHub portfolio with a README, tests, deployment instructions, and a clear statement that test deployments use no real funds.

**Closing message:** A Web3 application is not just a smart contract or a frontend. It is the complete flow between a user, wallet, application, RPC network, and contract—and every layer needs careful engineering.
