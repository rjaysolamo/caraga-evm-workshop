# Running and Testing the Workshop Project

This guide explains how to install the required tools, compile the contracts, run the automated tests, inspect test results, and deploy the example contract to a local Ethereum development network.

> **Safety:** This is an educational project. Use only Anvil's disposable local accounts. Never use real wallet private keys or real funds with these commands.

## 1. Prerequisites

You need:

- Git
- Foundry (Forge, Anvil, and Cast)
- A terminal
- A code editor such as Visual Studio Code (recommended)

### Install Foundry

On macOS, Linux, or WSL:

```sh
curl -L https://foundry.paradigm.xyz | bash
` ``

Then open a new terminal (or reload your shell configuration) and run:

```sh
foundryup
```

Verify the tools:

```sh
forge --version
anvil --version
cast --version
```

Official installation instructions: https://getfoundry.sh/introduction/installation/

## 2. Clone the repository

```sh
git clone https://github.com/rjaysolamo/caraga-evm-workshop.git
cd caraga-evm-workshop
```

If you already cloned it, update your local copy:

```sh
git pull origin main
```

## 3. Understand the project layout

```text
.
├── src/
│   └── Crowdfunding.sol       # Smart contract
├── test/
│   └── Crowdfunding.t.sol    # Automated Foundry tests
├── script/
│   └── Deploy.s.sol          # Deployment script
├── docs/
│   ├── evm-glossary.md
│   ├── workshop-outline.md
│   └── run-and-test.md
├── foundry.toml               # Foundry configuration
└── README.md
```

## 4. Build (compile) the contracts

From the repository root:

```sh
forge build
```

A successful build exits with status code 0. Build artifacts are written to `out/` (ignored by Git).

To display contract sizes:

```sh
forge build --sizes
```

## 5. Run the automated tests

Run the full test suite:

```sh
forge test
```

Show each test name and additional execution details:

```sh
forge test -vv
```

For more detailed traces when a test fails:

```sh
forge test -vvvv
```

Run tests from one test file:

```sh
forge test --match-path test/Crowdfunding.t.sol -vv
```

Run tests whose names match a pattern:

```sh
forge test --match-test testContribution -vv
```

Run the fuzz tests with a larger run count:

```sh
forge test --fuzz-runs 1000
```

### What the tests cover

The crowdfunding test suite exercises the main campaign rules, including:

- Recording contributions and updating the total raised.
- Rejecting zero-value and late contributions.
- Allowing the creator to withdraw after a successful campaign.
- Rejecting unauthorized withdrawals and withdrawals before the deadline.
- Allowing refunds after an unsuccessful campaign.
- Rejecting refunds when the goal was reached.

A passing test run means these automated checks passed for the tested cases. It is not proof that the contract is free of vulnerabilities.

## 6. Format Solidity files

Check formatting without changing files:

```sh
forge fmt --check
```

Apply the formatter:

```sh
forge fmt
```

After formatting, run the build and tests again:

```sh
forge build
forge test -vv
```

## 7. Run a local Ethereum network

Open a second terminal at the project directory and start Anvil:

```sh
anvil
```

Anvil starts a local JSON-RPC node at:

```text
http://127.0.0.1:8545
```

It prints funded development accounts and their private keys. These accounts are for local development only. Do not send these keys to anyone, commit them, or use them on a public network.

Keep this terminal running while you deploy and interact with the contract.

## 8. Deploy the contract to Anvil

In another terminal, set the private key for one of the Anvil accounts. Replace the placeholder with a key printed by your own Anvil process:

```sh
export ANVIL_PRIVATE_KEY=0xYOUR_LOCAL_ANVIL_PRIVATE_KEY
```

Deploy:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --broadcast \
  --private-key "$ANVIL_PRIVATE_KEY"
```

The command output includes the deployed contract address. Copy that address and set it in your terminal:

```sh
export CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT_ADDRESS
```

Do not commit a real private key or place a real wallet secret in project files.

## 9. Read contract state with Cast

Read the campaign goal:

```sh
cast call "$CONTRACT_ADDRESS" "goal()(uint256)" \
  --rpc-url http://127.0.0.1:8545
```

Read the campaign deadline:

```sh
cast call "$CONTRACT_ADDRESS" "deadline()(uint256)" \
  --rpc-url http://127.0.0.1:8545
```

Read the amount raised:

```sh
cast call "$CONTRACT_ADDRESS" "totalRaised()(uint256)" \
  --rpc-url http://127.0.0.1:8545
```

## 10. Send a contribution

Use a second Anvil account's private key for the contributor. Set it in the terminal:

```sh
export CONTRIBUTOR_PRIVATE_KEY=0xANOTHER_LOCAL_ANVIL_PRIVATE_KEY
```

Send a contribution:

```sh
cast send "$CONTRACT_ADDRESS" "contribute()" \
  --value 0.1ether \
  --rpc-url http://127.0.0.1:8545 \
  --private-key "$CONTRIBUTOR_PRIVATE_KEY"
```

Then read `totalRaised()` again to verify the state change.

## 11. Common problems

| Symptom | What to check |
|---|---|
| `forge: command not found` | Install Foundry, run `foundryup`, and reopen the terminal. |
| Connection refused at port 8545 | Make sure Anvil is running in another terminal. |
| Invalid private key | Copy a complete private key from the current local Anvil session. |
| Contract address not found | Confirm deployment succeeded and use the address printed by the script. |
| Test failed | Read the revert reason and trace with `forge test -vvvv`; check that you are running commands from the repository root. |

## 12. Suggested verification before the workshop

Run these commands from the repository root:

```sh
forge fmt --check
forge build --sizes
forge test -vv
```

Review the output rather than assuming success. If a command fails, resolve the reported issue and rerun the complete sequence.

## Further reading

- Foundry documentation: https://getfoundry.sh/
- Forge reference: https://getfoundry.sh/forge/
- Anvil reference: https://getfoundry.sh/anvil/
- Cast reference: https://getfoundry.sh/cast/
- Solidity documentation: https://docs.soliditylang.org/
