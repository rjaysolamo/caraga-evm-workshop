# VS Code: Get Free Sepolia ETH and Deploy

Use Visual Studio Code (VS Code) for the workshop. This guide covers requesting free Sepolia test ETH, configuring Foundry, and deploying the sample contract.

> Sepolia ETH is testnet currency with no intended real-world value. Use a dedicated test wallet with no real funds. Never share your recovery phrase or private key.

## 1. Open the workshop in VS Code

Install [Visual Studio Code](https://code.visualstudio.com/), then clone and open the repository:

```sh
git clone https://github.com/rjaysolamo/caraga-evm-workshop.git
cd caraga-evm-workshop
code .
```

If `code .` is unavailable, open VS Code and select **File → Open Folder**, then choose the repository directory.

In VS Code, open **Extensions** (`Cmd+Shift+X` on macOS or `Ctrl+Shift+X` on Windows/Linux) and install **Solidity** by Nomic Foundation.

Open **Terminal → New Terminal**. Install [Foundry](https://getfoundry.sh/) if needed, then verify:

```sh
forge --version
cast --version
anvil --version
```

## 2. Create a dedicated test wallet

1. Install [OKX Wallet](https://web3.okx.com/download).
2. Create a new wallet/account only for this workshop.
3. Back up the recovery phrase securely. Never share it.
4. Copy the account's public address (starts with `0x`).

A faucet only needs your public wallet address. Never enter your recovery phrase or private key on a faucet website.

## 3. Add the Ethereum Sepolia network

In OKX Wallet, open the network selector and select **Sepolia**. If it is hidden, enable test networks in OKX Wallet settings.

Use these network details when adding or configuring the network manually:

| Network setting | Value |
|---|---|
| Network name | Ethereum Sepolia |
| RPC URL | `https://ethereum-sepolia-rpc.publicnode.com` |
| Chain ID | `11155111` |
| Currency symbol | `ETH` |
| Block explorer URL | [https://sepolia.etherscan.io/](https://sepolia.etherscan.io/) |

The RPC URL above is a public endpoint. Public RPC services may apply rate limits; you can also use a Sepolia endpoint from a provider such as Alchemy or Infura.

## 4. Request free Sepolia ETH

A faucet sends test ETH to your public wallet address. You need it to pay transaction gas on Sepolia.

### Option A: Alchemy Sepolia Faucet

1. Open the [Alchemy Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia).
2. Sign in or complete any verification it requests.
3. Paste your OKX Wallet **public address**.
4. Submit the request.
5. Use the transaction link provided by the faucet to check its status.

Faucet limits and eligibility rules can change. A new wallet may not meet a provider's requirements.

### Option B: Other faucets

Visit the [Ethereum.org network and faucet guide](https://ethereum.org/developers/docs/networks/#sepolia) and choose another available Sepolia faucet.

Never pay anyone who promises to send you test ETH. If a faucet requires mainnet balance or activity and your new wallet is ineligible, try another provider or use local Anvil.

## 5. Verify your test ETH

- Check that OKX Wallet is still set to **Sepolia** and view your balance.
- Or paste your public address into [Sepolia Etherscan](https://sepolia.etherscan.io/).
- If the balance is not visible, check the faucet transaction link and confirm that it sent funds to the correct address.

## 6. Configure the Sepolia RPC and local environment

For workshop learning and prototyping, use the public Sepolia RPC endpoint:

```text
https://ethereum-sepolia-rpc.publicnode.com
```

Alternatively, create a Sepolia project with [Alchemy](https://www.alchemy.com/) or [Infura](https://www.infura.io/) and use its Sepolia HTTPS RPC URL.

In the VS Code integrated terminal, from the repository root, copy the sample environment file:

```sh
cp .env.example .env
```

Open `.env` in VS Code and set your values:

```dotenv
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com"
SEPOLIA_PRIVATE_KEY="0xYOUR_TEST_WALLET_PRIVATE_KEY"
```

Replace the private-key placeholder with the private key for your dedicated test wallet. Keep it secret. The repository's `.gitignore` excludes `.env`; never commit it.

Load the variables into the current integrated terminal:

```sh
set -a
source .env
set +a
```

Check the network before deploying:

```sh
cast chain-id --rpc-url "$SEPOLIA_RPC_URL"
```

Expected chain ID:

```text
11155111
```

If you open a new VS Code terminal, load `.env` again.

## 7. Build, test, and deploy

Run the local checks:

```sh
forge build
forge test -vv
```

Deploy to Sepolia:

```sh
forge script script/Deploy.s.sol:Deploy \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --broadcast \
  --private-key "$SEPOLIA_PRIVATE_KEY"
```

Open the deployed contract address on [Sepolia Etherscan](https://sepolia.etherscan.io/) to inspect the contract and its transactions.

**Safety check:** Confirm `cast chain-id` returns `11155111` before broadcasting. Never use a mainnet RPC URL or a wallet holding real funds for this workshop.

## Troubleshooting

| Problem | What to do |
|---|---|
| Faucet says the wallet is ineligible | Try another provider from Ethereum.org or use Anvil locally. |
| Faucet request is rate-limited | Wait for the provider's cooldown. |
| ETH does not appear | Check the transaction on Sepolia Etherscan and confirm OKX Wallet is on Sepolia. |
| `code .` is not found | Open VS Code and use **File → Open Folder**. |
| `forge` or `cast` is not found | Install Foundry and open a new integrated terminal. |
| Foundry cannot connect | Check the RPC URL, internet connection, and provider status. |
| Environment variable is missing | Run `source .env` again in the integrated terminal. |

## Security checklist

- Use a separate test wallet with no real funds.
- Never share a recovery phrase or private key.
- Never paste a private key into a faucet website.
- Keep `.env` out of Git; commit only `.env.example`.
- Do not deploy this educational contract to Ethereum Mainnet.
- Use local Anvil if you do not want to use a public testnet.

## References

- [Visual Studio Code](https://code.visualstudio.com/)
- [Nomic Foundation Solidity extension](https://marketplace.visualstudio.com/items?itemName=NomicFoundation.hardhat-solidity)
- [Ethereum.org — Sepolia network and faucets](https://ethereum.org/developers/docs/networks/)
- [Alchemy — Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
- [PublicNode — Sepolia RPC](https://ethereum-sepolia-rpc.publicnode.com)
- [Sepolia Etherscan](https://sepolia.etherscan.io/)
- [Foundry](https://getfoundry.sh/)
