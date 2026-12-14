import { useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { formatEther, isAddress } from "viem";
import { sepolia } from "viem/chains";
import { crowdfundingAbi, crowdfundingAddress } from "./web3";

function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export default function App() {
  const [amount, setAmount] = useState("0.01");
  const { address, chainId, isConnected } = useAccount();
  const { connect, connectors, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: hash, error: writeError, isPending: isWriting, writeContract } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  const enabled = Boolean(crowdfundingAddress && isAddress(crowdfundingAddress));
  const contract = {
    address: crowdfundingAddress ?? "0x0000000000000000000000000000000000000000",
    abi: crowdfundingAbi,
  } as const;

  const goal = useReadContract({ ...contract, functionName: "goal", query: { enabled } });
  const totalRaised = useReadContract({ ...contract, functionName: "totalRaised", query: { enabled } });
  const deadline = useReadContract({ ...contract, functionName: "deadline", query: { enabled } });
  const creator = useReadContract({ ...contract, functionName: "creator", query: { enabled } });
  const withdrawn = useReadContract({ ...contract, functionName: "fundsWithdrawn", query: { enabled } });
  const contribution = useReadContract({
    ...contract,
    functionName: "contributions",
    args: [address ?? "0x0000000000000000000000000000000000000000"],
    query: { enabled: enabled && Boolean(address) },
  });

  const refresh = () => {
    void goal.refetch();
    void totalRaised.refetch();
    void deadline.refetch();
    void creator.refetch();
    void withdrawn.refetch();
    void contribution.refetch();
  };

  const send = (functionName: "contribute" | "withdraw" | "claimRefund") => {
    if (!enabled || chainId !== sepolia.id) return;
    if (functionName === "contribute") {
      const value = Number(amount);
      if (!Number.isFinite(value) || value <= 0) return;
      writeContract({ ...contract, functionName, value: BigInt(Math.round(value * 1e6)) * 10n ** 12n });
      return;
    }
    writeContract({ ...contract, functionName });
  };

  const wrongNetwork = isConnected && chainId !== sepolia.id;

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">CARAGA EVM WORKSHOP · SEPOLIA TESTNET</p>
          <h1>Crowdfunding dApp</h1>
          <p className="muted">Connect a wallet, read contract state, and send transactions to Ethereum Sepolia.</p>
        </div>
        {isConnected ? (
          <button className="secondary" onClick={() => disconnect()}>{shortAddress(address ?? "")} · Disconnect</button>
        ) : (
          <div className="connectors">
            {connectors.map((connector) => (
              <button key={connector.uid} onClick={() => connect({ connector })} disabled={isConnecting}>
                {isConnecting ? "Connecting…" : `Connect ${connector.name}`}
              </button>
            ))}
          </div>
        )}
      </header>

      {!enabled && <p className="notice">Set VITE_CONTRACT_ADDRESS in frontend/.env.local to your Sepolia contract address.</p>}
      {wrongNetwork && <p className="notice">Switch your wallet to Ethereum Sepolia (Chain ID 11155111) before sending transactions.</p>}

      <section className="grid">
        <article className="panel">
          <p className="eyebrow">FUNDING GOAL</p>
          <strong>{goal.data === undefined ? "—" : `${formatEther(goal.data)} ETH`}</strong>
        </article>
        <article className="panel">
          <p className="eyebrow">TOTAL RAISED</p>
          <strong>{totalRaised.data === undefined ? "—" : `${formatEther(totalRaised.data)} ETH`}</strong>
        </article>
        <article className="panel">
          <p className="eyebrow">DEADLINE</p>
          <strong>{deadline.data === undefined ? "—" : new Date(Number(deadline.data) * 1000).toLocaleString()}</strong>
        </article>
      </section>

      <section className="panel actions">
        <div>
          <p className="eyebrow">CONTRIBUTE</p>
          <h2>Support this campaign</h2>
          <p className="muted">Use Sepolia test ETH. Your wallet will show the estimated gas fee before you confirm.</p>
        </div>
        <div className="action-row">
          <input aria-label="Contribution amount in ETH" type="number" min="0.000001" step="0.001" value={amount} onChange={(event) => setAmount(event.target.value)} />
          <button disabled={!isConnected || wrongNetwork || !enabled || isWriting} onClick={() => send("contribute")}>Contribute ETH</button>
        </div>
      </section>

      <section className="panel actions">
        <p className="eyebrow">CAMPAIGN ACTIONS</p>
        <div className="action-row">
          <button className="secondary" disabled={!isConnected || wrongNetwork || !enabled || isWriting} onClick={() => send("withdraw")}>Creator withdraw</button>
          <button className="secondary" disabled={!isConnected || wrongNetwork || !enabled || isWriting} onClick={() => send("claimRefund")}>Claim refund</button>
          <button className="secondary" onClick={refresh}>Refresh state</button>
        </div>
        <p className="muted">The contract enforces creator authorization, deadline, goal, and refund rules. Invalid actions will revert.</p>
        {address && <p className="muted">Your contribution: {contribution.data === undefined ? "—" : `${formatEther(contribution.data)} ETH`}</p>}
        {creator.data && <p className="muted">Creator: {creator.data}</p>}
        {withdrawn.data !== undefined && <p className="muted">Funds withdrawn: {withdrawn.data ? "Yes" : "No"}</p>}
      </section>

      {(isWriting || isConfirming) && <p className="notice">Transaction submitted. Waiting for wallet or network confirmation…</p>}
      {isConfirmed && <p className="success">Transaction confirmed: {hash}</p>}
      {writeError && <p className="error">{writeError.message}</p>}
      {hash && (
        <p className="muted break">
          Transaction: <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noreferrer">{hash}</a>
        </p>
      )}

      <footer>Educational demo · Ethereum Sepolia · Test ETH only · Never use real funds</footer>
    </main>
  );
}
