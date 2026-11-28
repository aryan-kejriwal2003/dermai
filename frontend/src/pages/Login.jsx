import { useState } from "react";

export default function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [role, setRole] = useState("patient");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setLoading(true);
    setError("");
    const url = isSignup ? "/auth/signup" : "/auth/login";
    const body = isSignup
      ? { ...form, role }
      : { email: form.email, password: form.password };
    try {
      const res = await fetch(`http://localhost:8000${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("name", data.name);
      onLogin(data.role, data.name);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>◎</span>
          <span style={styles.logoText}>DermAI</span>
        </div>
        <h2 style={styles.title}>{isSignup ? "Create account" : "Sign in"}</h2>
        <p style={styles.sub}>AI-powered skin disease detection</p>

        <div style={styles.roleToggle}>
          {["patient", "doctor"].map((r) => (
            <button
              key={r}
              style={{ ...styles.roleBtn, ...(role === r ? styles.roleActive : {}) }}
              onClick={() => setRole(r)}
            >
              {r === "patient" ? "Patient" : "Doctor"}
            </button>
          ))}
        </div>

        {isSignup && (
          <input
            style={styles.input}
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={handle}
          />
        )}
        <input
          style={styles.input}
          name="email"
          placeholder="Email address"
          type="email"
          value={form.email}
          onChange={handle}
        />
        <input
          style={styles.input}
          name="password"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={handle}
        />

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.btn} onClick={submit} disabled={loading}>
          {loading ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
        </button>

        <p style={styles.toggle}>
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <span
            style={styles.link}
            onClick={() => { setIsSignup(!isSignup); setError(""); }}
          >
            {isSignup ? " Sign in" : " Sign up"}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f5f7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: 24,
    padding: "48px 40px",
    width: "100%",
    maxWidth: 420,
    boxShadow: "0 4px 32px rgba(0,0,0,0.08)",
  },
  logo: { display: "flex", alignItems: "center", gap: 10, marginBottom: 28 },
  logoIcon: { fontSize: 28, color: "#0071e3" },
  logoText: { fontSize: 24, fontWeight: 700, color: "#1d1d1f", letterSpacing: "-0.5px" },
  title: { fontSize: 28, fontWeight: 700, color: "#1d1d1f", margin: "0 0 6px", letterSpacing: "-0.5px" },
  sub: { fontSize: 15, color: "#6e6e73", margin: "0 0 28px" },
  roleToggle: {
    display: "flex", gap: 8, marginBottom: 20,
    background: "#f5f5f7", borderRadius: 12, padding: 4,
  },
  roleBtn: {
    flex: 1, padding: "10px 0", border: "none", borderRadius: 10,
    fontSize: 14, fontWeight: 500, cursor: "pointer",
    background: "transparent", color: "#6e6e73",
  },
  roleActive: {
    background: "#fff", color: "#1d1d1f",
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
  },
  input: {
    width: "100%", padding: "14px 16px",
    border: "1px solid #d2d2d7", borderRadius: 12,
    fontSize: 15, marginBottom: 12, outline: "none",
    fontFamily: "inherit", color: "#1d1d1f", boxSizing: "border-box",
  },
  error: {
    background: "#fff2f2", border: "1px solid #ffb3b3",
    borderRadius: 10, padding: "10px 14px",
    color: "#c0392b", fontSize: 13, marginBottom: 12,
  },
  btn: {
    width: "100%", padding: "14px", background: "#0071e3",
    color: "#fff", border: "none", borderRadius: 12,
    fontSize: 16, fontWeight: 600, cursor: "pointer", marginBottom: 20,
  },
  toggle: { textAlign: "center", fontSize: 14, color: "#6e6e73", margin: 0 },
  link: { color: "#0071e3", cursor: "pointer", fontWeight: 500 },
};