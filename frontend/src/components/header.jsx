export default function Header() {
  return (
    <header style={styles.header}>
      <div style={styles.inner}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>◎</span>
          <span style={styles.logoText}>DermAI</span>
        </div>
        <span style={styles.tagline}>AI-powered skin disease detection</span>
      </div>
    </header>
  );
}

const styles = {
  header: {
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(20px)",
    borderBottom: "1px solid #d2d2d7",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  inner: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "16px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    fontSize: 22,
    color: "#0071e3",
  },
  logoText: {
    fontSize: 20,
    fontWeight: 700,
    color: "#1d1d1f",
    letterSpacing: "-0.3px",
  },
  tagline: {
    fontSize: 14,
    color: "#6e6e73",
  },
};