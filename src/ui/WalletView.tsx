import { useCallback, useEffect, useState } from "react";
import type { Wallet } from "@neuraiproject/neurai-jswallet";

interface Props {
  wallet: Wallet;
  network: string;
  onConnect: (uri: string) => Promise<void>;
  onLogout: () => void;
  sessions: number;
  log: string[];
}

export default function WalletView({ wallet, network, onConnect, onLogout, sessions, log }: Props) {
  const [address, setAddress] = useState<string>("");
  const [balance, setBalance] = useState<number | null>(null);
  const [uri, setUri] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const addr = await wallet.getReceiveAddress();
      setAddress(addr);
      const bal = await wallet.getBalance();
      setBalance(bal);
    } catch {
      // ignore for the skeleton
    }
  }, [wallet]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handlePair = async () => {
    if (!uri.trim()) return;
    setBusy(true);
    try {
      await onConnect(uri.trim());
      setUri("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section style={styles.card}>
        <h2>Wallet</h2>
        <div style={styles.row}>
          <span style={styles.label}>Network</span>
          <strong>{network}</strong>
        </div>
        <div style={styles.row}>
          <span style={styles.label}>Receive address</span>
          <code style={styles.code}>{address || "…"}</code>
        </div>
        <div style={styles.row}>
          <span style={styles.label}>Balance</span>
          <strong>{balance !== null ? `${balance} ${wallet.baseCurrency}` : "…"}</strong>
        </div>
        <div style={styles.row}>
          <span style={styles.label}>Active sessions</span>
          <strong>{sessions}</strong>
        </div>
        <div style={styles.actions}>
          <button onClick={refresh}>Refresh</button>
          <button onClick={onLogout} style={styles.danger}>
            Log out
          </button>
        </div>
      </section>

      <section style={styles.card}>
        <h2>Connect dApp</h2>
        <p style={styles.hint}>Paste the WalletConnect pairing URI shown by the dApp:</p>
        <input
          type="text"
          value={uri}
          onChange={(e) => setUri(e.target.value)}
          placeholder="wc:..."
          style={styles.input}
        />
        <button onClick={handlePair} disabled={busy || !uri.trim()} style={styles.primary}>
          {busy ? "Pairing…" : "Pair"}
        </button>
      </section>

      <section style={styles.card}>
        <h2>Log</h2>
        <pre style={styles.log}>{log.join("\n") || "(empty)"}</pre>
      </section>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: { background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: 8, padding: 16, marginBottom: 16 },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", fontSize: 14 },
  label: { color: "#666" },
  code: { fontFamily: "monospace", fontSize: 12, wordBreak: "break-all", textAlign: "right", maxWidth: "60%" },
  actions: { display: "flex", gap: 8, marginTop: 12 },
  danger: { background: "#b91c1c", color: "white", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer" },
  primary: { background: "#1e293b", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer", marginTop: 8 },
  hint: { color: "#666", fontSize: 13, marginTop: 0 },
  input: { display: "block", width: "100%", boxSizing: "border-box", padding: 8, fontFamily: "monospace", fontSize: 13 },
  log: { background: "#0f172a", color: "#a3e635", padding: 12, borderRadius: 4, fontSize: 12, maxHeight: 200, overflow: "auto", whiteSpace: "pre-wrap" },
};
