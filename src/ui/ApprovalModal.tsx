interface Props {
  open: boolean;
  title: string;
  body: string;
  onApprove: () => void;
  onReject: () => void;
}

export default function ApprovalModal({ open, title, body, onApprove, onReject }: Props) {
  if (!open) return null;
  return (
    <div style={styles.overlay} role="dialog" aria-modal="true">
      <div style={styles.modal}>
        <h3 style={styles.title}>{title}</h3>
        <pre style={styles.body}>{body}</pre>
        <div style={styles.row}>
          <button onClick={onReject} style={styles.reject}>
            Reject
          </button>
          <button onClick={onApprove} style={styles.approve}>
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modal: { background: "white", borderRadius: 8, padding: 24, width: "90%", maxWidth: 480, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" },
  title: { marginTop: 0 },
  body: { background: "#f5f5f5", padding: 12, borderRadius: 4, fontSize: 13, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: 200, overflow: "auto" },
  row: { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 },
  approve: { background: "#15803d", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer" },
  reject: { background: "#b91c1c", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer" },
};
