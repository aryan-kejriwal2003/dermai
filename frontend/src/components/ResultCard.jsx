const SEVERITY_CONFIG = {
  high:   { color: "#ff3b30", bg: "#fff2f2", label: "High risk — see a doctor" },
  medium: { color: "#ff9500", bg: "#fff8f0", label: "Medium risk — monitor closely" },
  low:    { color: "#34c759", bg: "#f6fff8", label: "Low risk — generally benign" },
};

export default function ResultCard({ result }) {
  const sev = SEVERITY_CONFIG[result.severity] || SEVERITY_CONFIG.low;

  return (
    <div style={styles.card}>
      <div style={styles.topRow}>
        <div>
          <p style={styles.cardLabel}>Primary detection</p>
          <h2 style={styles.prediction}>{result.prediction}</h2>
        </div>
        <div style={{ ...styles.sevBadge, background: sev.bg, color: sev.color }}>
          {sev.label}
        </div>
      </div>

      <div style={{ ...styles.confBar, background: sev.bg }}>
        <div style={styles.confLabel}>
          <span>Confidence</span>
          <span style={{ color: sev.color, fontWeight: 600 }}>
            {(result.confidence * 100).toFixed(1)}%
          </span>
        </div>
        <div style={styles.barTrack}>
          <div
            style={{
              ...styles.barFill,
              width: `${result.confidence * 100}%`,
              background: sev.color,
            }}
          />
        </div>
      </div>

      <div style={styles.section}>
        <p style={styles.sectionLabel}>All predictions</p>
        {result.all_predictions.map((p) => (
          <div key={p.label} style={styles.predRow}>
            <span style={styles.predName}>{p.label}</span>
            <div style={styles.miniTrack}>
              <div
                style={{
                  ...styles.miniBar,
                  width: `${p.confidence * 100}%`,
                  background: p.label === result.prediction ? "#0071e3" : "#d2d2d7",
                }}
              />
            </div>
            <span style={styles.predPct}>{(p.confidence * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: "#fff",
    borderRadius: 20,
    padding: 28,
    boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 20,
    flexWrap: "wrap",
  },
  cardLabel: {
    fontSize: 12,
    color: "#6e6e73",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    margin: "0 0 6px",
  },
  prediction: {
    fontSize: 26,
    fontWeight: 700,
    color: "#1d1d1f",
    margin: 0,
    letterSpacing: "-0.5px",
  },
  sevBadge: {
    borderRadius: 980,
    padding: "8px 16px",
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  confBar: {
    borderRadius: 12,
    padding: "14px 16px",
    marginBottom: 20,
  },
  confLabel: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 14,
    color: "#1d1d1f",
    marginBottom: 8,
  },
  barTrack: {
    height: 6,
    background: "#e5e5ea",
    borderRadius: 980,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 980,
    transition: "width 0.6s ease",
  },
  section: { marginTop: 4 },
  sectionLabel: {
    fontSize: 12,
    color: "#6e6e73",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: 12,
  },
  predRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  predName: {
    fontSize: 13,
    color: "#1d1d1f",
    flex: "0 0 180px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  miniTrack: {
    flex: 1,
    height: 4,
    background: "#f2f2f7",
    borderRadius: 980,
    overflow: "hidden",
  },
  miniBar: {
    height: "100%",
    borderRadius: 980,
    transition: "width 0.6s ease",
  },
  predPct: {
    fontSize: 12,
    color: "#6e6e73",
    flex: "0 0 44px",
    textAlign: "right",
  },
};