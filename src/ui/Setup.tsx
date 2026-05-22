import { useState } from "react";
import { generateMnemonic, isMnemonicValid } from "@neuraiproject/neurai-jswallet";
import type { Network } from "../wallet/storage";

interface Props {
  onCreate: (mnemonic: string, network: Network) => void;
}

export default function Setup({ onCreate }: Props) {
  const [mnemonic, setMnemonic] = useState("");
  const [network, setNetwork] = useState<Network>("xna-test");
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    setMnemonic(generateMnemonic());
    setError(null);
  };

  const handleSubmit = () => {
    const trimmed = mnemonic.trim();
    if (!isMnemonicValid(trimmed)) {
      setError("Invalid mnemonic phrase");
      return;
    }
    onCreate(trimmed, network);
  };

  return (
    <section style={styles.card}>
      <h2>Set up wallet</h2>
      <label style={styles.label}>Network</label>
      <select value={network} onChange={(e) => setNetwork(e.target.value as Network)} style={styles.input}>
        <option value="xna-test">Testnet (xna-test)</option>
        <option value="xna">Mainnet (xna)</option>
      </select>

      <label style={styles.label}>Mnemonic (12 or 24 words)</label>
      <textarea
        value={mnemonic}
        onChange={(e) => setMnemonic(e.target.value)}
        placeholder="word1 word2 word3 …"
        style={{ ...styles.input, height: 80 }}
      />
      <div style={styles.row}>
        <button onClick={handleGenerate}>Generate new</button>
        <button onClick={handleSubmit} style={styles.primary} disabled={!mnemonic.trim()}>
          Open wallet
        </button>
      </div>
      {error && <p style={styles.error}>{error}</p>}
      <p style={styles.warning}>
        Reference wallet — do <strong>not</strong> use mainnet keys with real funds.
        The mnemonic is stored unencrypted in <code>localStorage</code>.
      </p>
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: { background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: 8, padding: 16 },
  label: { display: "block", marginTop: 12, marginBottom: 4, fontSize: 13, color: "#444" },
  input: { display: "block", width: "100%", boxSizing: "border-box", padding: 8, fontFamily: "monospace", fontSize: 13 },
  row: { display: "flex", gap: 8, marginTop: 12 },
  primary: { background: "#1e293b", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer" },
  error: { color: "#b91c1c", marginTop: 8 },
  warning: { color: "#92400e", fontSize: 12, marginTop: 12 },
};
