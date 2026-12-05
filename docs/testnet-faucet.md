# Getting Free Ethereum Sepolia Testnet ETH

This guide shows workshop participants how to request free **Sepolia ETH** and use it to deploy and test the crowdfunding contract on Ethereum's public Sepolia testnet.

> **Important:** Sepolia ETH is testnet currency. It has no intended real-world value and must never be purchased, sold, or confused with real ETH. The workshop's default path is still local Anvil; public testnet deployment is optional and requires an internet connection and an RPC provider.

## 1. Create a separate test wallet

1. Install a wallet such as [MetaMask](https://metamask.io/).
2. Create a new wallet/account specifically for development and testnet exercises.
3. Back up its recovery phrase securely and never share it with anyone.
4. Copy the account's public address. An Ethereum address starts with `0x`.

**Do not use your main wallet or an account that holds real funds for this workshop.** A faucet only needs your public address. Never enter your recovery phrase or private key on a faucet website.

## 2. Switch the wallet to Ethereum Sepolia

In MetaMask, open the network selector and choose **Sepolia**. If it is not visible, open Settings → Advanced and enable test networks, then select Sepolia.

Network details:

| Setting | Value |
|---|---|
| Network | Ethereum Sepolia |
| Chain ID | `11155111` |
| Currency symbol | `ETH` |
| Block explorer | [Sepolia Etherscan](https://sepolia.etherscan.io/) |

Sepolia is Ethereum's recommended public testnet for application and smart contract development. See the [Ethereum network documentation](https://ethereum.org/developers/docs/networks/).

## 3. Request free Sepolia ETH from a faucet

A faucet sends a small amount of testnet ETH to your public wallet address. You need Sepolia ETH to pay gas for public testnet transactions.

### Faucet option A — Alchemy

1. Open the [Alchemy Ethereum Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia).
2. Copy your wallet's public `0x...` address from MetaMask.
3. Paste the address into the faucet.
4. Complete any verification shown and submit the request.
5. Open the transaction link provided by the faucet to check its status.

Alchemy currently lists a 0.1 Sepolia ETH request per wallet every 24 hours. Its eligibility checks may require at least 0.001 ETH and transaction activity on Ethereum Mainnet for the same address. If a new workshop wallet is not eligible, use another faucet listed on the official Ethereum page.

### Faucet option B — Other community-listed faucets

Open the [Ethereum.org Sepolia faucet directory](https://ethereum.org/developers/docs/networks/#sepolia) and choose another listed provider, such as the Google Cloud Web3 faucet or a provider available to you.

Faucet limits, sign-in requirements, eligibility checks, and available balances can change. Follow the instructions shown by the provider. Never pay someone who promises to send you testnet ETH.

## 4. Confirm that the ETH arrived

1. In MetaMask, make sure the selected network is **Sepolia**, not Ethereum Mainnet.
2. Check the wallet balance.
3. Or paste your public address into [Sepolia Etherscan](https://sepolia.etherscan.io/).

If the balance does not appear immediately, check the faucet's transaction link and wait for confirmation. Also verify that the faucet sent funds to the correct address and that your wallet is displaying Sepolia.

## 5. Get a Sepolia RPC endpoint

Foundry needs an RPC URL to connect to the public testnet. Create a Sepolia app or project with an RPC provider such as [Alchemy](https://www.alchemy.com/) or [Infura](https://www.infura.io/), then copy its **Ethereum Sepolia HTTPS RPC URL**.

Keep the RPC URL private if it contains an API key. Do not publish provider credentials in screenshots, commits, or public messages.

## 6. Configure your local environment

From the repository root, create a local `.env` file:

```sh
touch .env
```

The repository's `.gitignore` already excludes `.env`. Add your own values to that file:

```sh
SEPOLIA_RPC_URL="https://YOUR_SEPOLIA_RPC_URL"
SEPOLIA_PRIVATE_KEY="0xYOUR_TEST_WALLET_PRIVATE_KEY"
```

Use only the private key for the separate, disposable test wallet created for this exercise. Never use a mainnet wallet key. Never commit `.env`.

Load the variables into your current terminal:

```sh
set -a
source .env
set +a
```

Check that both variables are set without printing their values:

```sh
test -n "$SEPOLIA_RPC_URL" && echo "Sepolia RPC configured"
test -n "$SEPOLIA_PRIVATE_KEY" && echo "Test wallet key configured"
```

## 7. Build, test, and deploy to Sepolia

Run the local checks first:

```sh
forge build
forge test -vv
```

Deploy the workshop contract:

```sh
forge script script/Deploy.s.sol:Deploy \\
  --rpc-url "$SEPOLIA_RPC_URL" \\
  --broadcast \\
  --private-key "$SEPOLIA_PRIVATE_KEY"
```

Copy the contract address from the successful deployment output. Open [Sepolia Etherscan](https://sepolia.etherscan.io/) and search for that address to inspect the deployed contract and its transactions.

**Do not use this command with a mainnet RPC URL or a real-funds wallet.** Always confirm the network is Sepolia before signing a transaction.

## Troubleshooting

| Problem | What to do |
|---|---|
| Faucet says the wallet is not eligible | Try another provider from the Ethereum.org faucet directory or use local Anvil. Some faucets require mainnet balance/activity. |
| Faucet request is rate-limited | Wait for the provider's stated cooldown period. |
| ETH is not visible in MetaMask | Select Sepolia and verify the receiving address and transaction on Sepolia Etherscan. |
| Foundry cannot connect | Check the Sepolia RPC URL, internet connection, and provider status. |
| Transaction runs out of funds | Request more Sepolia ETH from a faucet or continue with Anvil. |
| Private key or RPC variable is missing | Reload `.env` using the commands above and check that the variable is non-empty. |

## Security reminders

- Testnet ETH is not real ETH and has no intended monetary value.
- Never share your recovery phrase or private key with a faucet, instructor, or another participant.
- Use a dedicated test wallet with no real funds.
- Keep `.env` out of Git. The repository already ignores it; verify with `git status --short` before committing.
- Never switch the deployment command to Ethereum Mainnet for this workshop.
- Public testnet deployment is optional. You can complete the core exercises offline using Anvil as described in [Running and Testing the Workshop Project](run-and-test.md).

## References

- [Ethereum.org — Networks and Sepolia faucets](https://ethereum.org/developers/docs/networks/)
- [Alchemy — Ethereum Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
- [Sepolia Etherscan](https://sepolia.etherscan.io/)
- [Foundry documentation](https://getfoundry.sh/)
