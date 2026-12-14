import { useMemo, useState } from "react";
import {
  useAccount, useConnect, useDisconnect, useReadContract, useSwitchChain,
  useWaitForTransactionReceipt, useWriteContract,
} from "wagmi";
import { formatEther, isAddress, parseEther } from "viem";
import { sepolia } from "viem/chains";
import { crowdfundingAbi, crowdfundingAddress } from "./web3";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

function shortAddress(address: string): string {
  return address.slice(0, 6) + "…" + address.slice(-4);
}

function formatEth(value: bigint | undefined): string {
  return value === undefined ? "—" : Number(formatEther(value)).toLocaleString("en-US", {
    maximumFractionDigits: 4,
  });
}

export default function App() {
  const [amount, setAmount] = useState("0.01");
  const [amountError, setAmountError] = useState("");
  const { address, chainId, isConnected } = useAccount();
  const { connect, connectors, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const {
    data: hash, error: writeError, isPending: isWriting, writeContract, reset: resetWrite,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  const enabled = Boolean(crowdfundingAddress && isAddress(crowdfundingAddress));
  const contract = {
    address: crowdfundingAddress ?? ZERO_ADDRESS,
    abi: crowdfundingAbi,
  } as const;
  const correctNetwork = chainId === sepolia.id;
  const walletReady = isConnected && correctNetwork && enabled;

  const goal = useReadContract({ ...contract, functionName: "goal", query: { enabled } });
  const totalRaised = useReadContract({ ...contract, functionName: "totalRaised", query: { enabled } });
  const deadline = useReadContract({ ...contract, functionName: "deadline", query: { enabled } });
  const creator = useReadContract({ ...contract, functionName: "creator", query: { enabled } });
  const withdrawn = useReadContract({ ...contract, functionName: "fundsWithdrawn", query: { enabled } });
  const contribution = useReadContract({
    ...contract,
    functionName: "contributions",
    args: [address ?? ZERO_ADDRESS],
    query: { enabled: enabled && Boolean(address) },
  });

  const campaign = useMemo(() => {
    const target = goal.data;
    const raised = totalRaised.data;
    const endsAt = deadline.data;
    const progress = target && target > 0n && raised !== undefined
      ? Math.min(100, Number((raised * 10_000n) / target) / 100)
      : 0;
    const ended = endsAt !== undefined && BigInt(Math.floor(Date.now() / 1000)) >= endsAt;
    const reached = target !== undefined && raised !== undefined && raised >= target;
    return {
      progress,
      ended,
      reached,
      status: ended ? (reached ? "Goal reached" : "Campaign ended") : "Funding is open",
    };
  }, [deadline.data, goal.data, totalRaised.data]);

  const isCreator = Boolean(
    address && creator.data && address.toLowerCase() === creator.data.toLowerCase()
  );
  const hasContributed = Boolean(contribution.data && contribution.data > 0n);
  const canWithdraw = walletReady && isCreator && campaign.ended && campaign.reached && withdrawn.data === false;
  const canRefund = walletReady && hasContributed && campaign.ended && !campaign.reached && withdrawn.data === false;

  const refresh = () => {
    void goal.refetch();
    void totalRaised.refetch();
    void deadline.refetch();
    void creator.refetch();
    void withdrawn.refetch();
    void contribution.refetch();
  };

  const send = (functionName: "contribute" | "withdraw" | "claimRefund") => {
    if (!walletReady || isWriting || isConfirming) return;
    if (functionName === "contribute") {
      try {
        const parsedAmount = parseEther(amount);
        if (parsedAmount <= 0n) {
          setAmountError("Enter an amount greater than zero.");
          return;
        }
        setAmountError("");
        resetWrite();
        writeContract({ ...contract, functionName, value: parsedAmount });
      } catch {
        setAmountError("Enter a valid ETH amount.");
      }
      return;
    }
    resetWrite();
    writeContract({ ...contract, functionName });
  };

  const busy = isWriting || isConfirming;
  const transactionUrl = hash ? "https://sepolia.etherscan.io/tx/" + hash : undefined;

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Caraga EVM Workshop home">
          <span className="brand-mark">C</span>
          <span className="brand-copy"><strong>CARAGA EVM</strong><small>WORKSHOP LAB</small></span>
        </a>
        <div className="header-actions">
          <span className="network-pill"><span className="network-dot" />Ethereum Sepolia</span>
          {isConnected ? (
            <div className="wallet-control">
              <span className="wallet-address">{shortAddress(address ?? "")}</span>
              <button className="button button-quiet button-small" onClick={() => disconnect()}>Disconnect</button>
            </div>
          ) : (
            <button
              className="button button-primary button-small"
              disabled={isConnecting || connectors.length === 0}
              onClick={() => {
                const connector = connectors[0];
                if (connector) connect({ connector });
              }}
            >
              {isConnecting ? "Connecting…" : "Connect wallet"}
            </button>
          )}
        </div>
      </header>

      <main className="page-content">
        <section className="page-intro">
          <div>
            <p className="eyebrow">DECENTRALIZED APPLICATION · LIVE DEMO</p>
            <h1>Community crowdfunding</h1>
            <p className="intro-copy">
              A simple on-chain campaign. Connect your wallet to contribute and see how a real Ethereum transaction works.
            </p>
          </div>
          <div className="intro-meta">
            <span className={"status-pill " + (campaign.ended ? "status-ended" : "status-live")}>
              <span className="status-dot" />{campaign.status}
            </span>
            <span className="chain-label">CHAIN ID&nbsp; {sepolia.id}</span>
          </div>
        </section>

        {!enabled && (
          <div className="notice notice-warning">
            <strong>Contract not configured</strong>
            <span>Set VITE_CONTRACT_ADDRESS in frontend/.env.local to the deployed Sepolia contract.</span>
          </div>
        )}
        {isConnected && !correctNetwork && (
          <div className="notice notice-warning">
            <div>
              <strong>Wrong network selected</strong>
              <span>Switch to Ethereum Sepolia to read and send campaign transactions.</span>
            </div>
            <button className="button button-primary button-small" disabled={isSwitching}
              onClick={() => switchChain({ chainId: sepolia.id })}>
              {isSwitching ? "Switching…" : "Switch network"}
            </button>
          </div>
        )}

        <section className="dashboard-grid">
          <div className="main-column">
            <article className="campaign-card">
              <div className="campaign-card-top">
                <div>
                  <p className="eyebrow">THE CAMPAIGN</p>
                  <h2>Build something together.</h2>
                  <p className="card-description">
                    Every contribution is recorded on Ethereum Sepolia. Follow the transaction from your wallet to the blockchain explorer.
                  </p>
                </div>
                <div className="campaign-symbol" aria-hidden="true"><span>↗</span></div>
              </div>

              <div className="funding-summary">
                <div>
                  <span className="metric-label">Total raised</span>
                  <div className="raised-value">{formatEth(totalRaised.data)} <small>ETH</small></div>
                </div>
                <div className="goal-value">
                  <span className="metric-label">Funding goal</span>
                  <strong>{formatEth(goal.data)} ETH</strong>
                </div>
              </div>
              <div className="progress-track" role="progressbar" aria-label="Campaign funding progress"
                aria-valuenow={Math.round(campaign.progress)} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: campaign.progress + "%" }} />
              </div>
              <div className="progress-caption">
                <strong>{campaign.progress.toFixed(1)}% funded</strong>
                <span>{campaign.reached ? "Goal reached" : "Towards the goal"}</span>
              </div>
              <div className="campaign-facts">
                <div>
                  <span className="fact-icon">◷</span>
                  <span><small>Campaign deadline</small><strong>
                    {deadline.data === undefined ? "Loading…" : new Date(Number(deadline.data) * 1000).toLocaleDateString("en-US", {
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </strong></span>
                </div>
                <div>
                  <span className="fact-icon">◎</span>
                  <span><small>Your contribution</small><strong>{formatEth(contribution.data)} ETH</strong></span>
                </div>
              </div>
            </article>

            <article className="details-card">
              <div className="section-heading">
                <div><p className="eyebrow">ON-CHAIN DETAILS</p><h3>Campaign information</h3></div>
                <button className="button button-quiet button-small" onClick={refresh}>Refresh data</button>
              </div>
              <div className="detail-row"><span>Network</span><strong>Ethereum Sepolia</strong></div>
              <div className="detail-row">
                <span>Contract address</span>
                {enabled ? (
                  <a href={"https://sepolia.etherscan.io/address/" + crowdfundingAddress}
                    target="_blank" rel="noreferrer">{shortAddress(crowdfundingAddress!)} ↗</a>
                ) : <strong>Not configured</strong>}
              </div>
              <div className="detail-row"><span>Campaign creator</span><strong>{creator.data ? shortAddress(creator.data) : "—"}</strong></div>
              <div className="detail-row"><span>Funds withdrawn</span><strong>
                {withdrawn.data === undefined ? "—" : withdrawn.data ? "Yes" : "No"}
              </strong></div>
            </article>

            {(isCreator || hasContributed) && (
              <article className="details-card management-card">
                <div className="section-heading">
                  <div><p className="eyebrow">AFTER THE DEADLINE</p><h3>Campaign actions</h3></div>
                </div>
                <p className="card-description">
                  These actions become available when the campaign deadline and funding conditions are met.
                </p>
                <div className="management-actions">
                  {isCreator && <button className="button button-secondary" disabled={!canWithdraw || busy}
                    onClick={() => send("withdraw")}>Withdraw funds</button>}
                  {hasContributed && <button className="button button-secondary" disabled={!canRefund || busy}
                    onClick={() => send("claimRefund")}>Claim refund</button>}
                </div>
              </article>
            )}
          </div>

          <aside className="side-column">
            <article className="contribute-card">
              <p className="eyebrow">MAKE A CONTRIBUTION</p>
              <h2>Back this campaign</h2>
              <p className="card-description">
                Choose an amount in Sepolia ETH. Your wallet will show the transaction details and estimated gas before you approve.
              </p>
              <label className="field-label" htmlFor="contribution-amount">Contribution amount</label>
              <div className="amount-input-wrap">
                <input id="contribution-amount" type="number" min="0.000000000000000001" step="0.001"
                  inputMode="decimal" value={amount}
                  onChange={(event) => { setAmount(event.target.value); setAmountError(""); }}
                  disabled={busy || campaign.ended} />
                <span>ETH</span>
              </div>
              <div className="amount-presets" aria-label="Suggested contribution amounts">
                {["0.01", "0.05", "0.1"].map((preset) => (
                  <button key={preset} className={amount === preset ? "preset-active" : ""} type="button"
                    onClick={() => { setAmount(preset); setAmountError(""); }}
                    disabled={busy || campaign.ended}>{preset} ETH</button>
                ))}
              </div>
              {amountError && <p className="field-error">{amountError}</p>}
              <button className="button button-primary contribute-button"
                disabled={!walletReady || busy || campaign.ended || campaign.reached}
                onClick={() => send("contribute")}>
                {busy ? "Transaction in progress…" : "Contribute now"}<span aria-hidden="true">↗</span>
              </button>
              {!isConnected && <p className="helper-text">Connect your wallet to get started.</p>}
              {isConnected && !correctNetwork && <p className="helper-text">Switch to Sepolia before contributing.</p>}
              {isConnected && correctNetwork && !enabled && <p className="helper-text">The campaign contract address is not configured.</p>}
              {campaign.ended && <p className="helper-text">This campaign has ended. Contributions are closed.</p>}
              {campaign.reached && !campaign.ended && <p className="helper-text">The funding goal has already been reached.</p>}
              <div className="testnet-note">
                <span className="note-icon">i</span>
                <p>This is a testnet demo. Sepolia ETH has no intended monetary value, but transactions still use gas.</p>
              </div>
            </article>

            <article className="wallet-card">
              <div className="wallet-card-heading">
                <span className="wallet-icon">⌘</span>
                <div><strong>Wallet connection</strong><small>{isConnected ? "Wallet connected" : "No wallet connected"}</small></div>
                <span className={"connection-indicator " + (isConnected ? "is-connected" : "")} />
              </div>
              {isConnected && address ? (
                <div className="wallet-detail"><span>Address</span><strong>{shortAddress(address)}</strong></div>
              ) : <p className="wallet-hint">Connect an injected wallet such as MetaMask.</p>}
            </article>
          </aside>
        </section>

        {(busy || isConfirmed || writeError) && (
          <section className={"transaction-feedback " + (writeError ? "feedback-error" : isConfirmed ? "feedback-success" : "")}>
            <div>
              <strong>{writeError ? "Transaction could not be submitted" : isConfirmed ? "Transaction confirmed" :
                isConfirming ? "Waiting for network confirmation" : "Confirm transaction in your wallet"}</strong>
              <p>{writeError?.message ?? (isConfirmed
                ? "Your transaction has been recorded on Ethereum Sepolia."
                : "Keep this page open while the transaction is processed.")}</p>
              {transactionUrl && <a href={transactionUrl} target="_blank" rel="noreferrer">View on Sepolia Etherscan ↗</a>}
            </div>
            {isConfirmed && <span className="feedback-check">✓</span>}
          </section>
        )}
      </main>

      <footer className="site-footer">
        <span>CARAGA EVM WORKSHOP</span>
        <span>Educational demo · Sepolia testnet · Never use real funds</span>
      </footer>
    </div>
  );
}
