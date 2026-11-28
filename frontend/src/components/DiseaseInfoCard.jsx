export default function DiseaseInfoCard({ info, severity }) {
  if (!info) return null;

  return (
    <div style={styles.card}>
      <p style={styles.label}>About this condition</p>
      <p style={styles.description}>{info.description}</p>

      <div style={{ ...styles.adviceBox, ...(info.see_doctor ? styles.urgentBox : styles.safeBox) }}>
        <div style={styles.adviceIcon}>{info.see_doctor ? "⚕" : "✓"}</div>
        <div>
          <p style={{ ...styles.adviceTitle, color: info.see_doctor ? "#c0392b" : "#1a7a36" }}>
            {info.see_doctor ? "Medical attention recommended" : "Generally safe to monitor"}
          </p>
          <p style={styles.adviceText}>{info.advice}</p>
        </div>
      </div>

      <div style={styles.disclaimer}>
        <p style={styles.disclaimerText}>
          This is an AI-generated assessment and not a medical diagnosis.
          Always consult a certified dermatologist for accurate diagnosis and treatment.
        </p>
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
  label: {
    fontSize: 12,
    color: "#6e6e73",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    margin: "0 0 10px",
  },
  description: {
    fontSize: 16,
    color: "#1d1d1f",
    lineHeight: 1.6,
    margin: "0 0 20px",
  },
  adviceBox: {
    borderRadius: 14,
    padding: "16px 18px",
    display: "flex",
    gap: 14,
    alignItems: "flex-start",
    marginBottom: 20,
  },
  urgentBox: {
    background: "#fff2f2",
    border: "1px solid #ffb3b3",
  },
  safeBox: {
    background: "#f6fff8",
    border: "1px solid #a3e8b0",
  },
  adviceIcon: {
    fontSize: 22,
    lineHeight: 1,
    marginTop: 2,
  },
  adviceTitle: {
    fontSize: 15,
    fontWeight: 600,
    margin: "0 0 4px",
  },
  adviceText: {
    fontSize: 14,
    color: "#3d3d3f",
    margin: 0,
    lineHeight: 1.5,
  },
  disclaimer: {
    background: "#f5f5f7",
    borderRadius: 10,
    padding: "12px 14px",
  },
  disclaimerText: {
    fontSize: 12,
    color: "#6e6e73",
    margin: 0,
    lineHeight: 1.5,
  },
};