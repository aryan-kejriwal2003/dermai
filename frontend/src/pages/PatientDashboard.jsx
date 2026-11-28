import { useState, useEffect } from "react";
import UploadSection from "../components/UploadSection";
import ResultCard from "../components/ResultCard";
import DiseaseInfoCard from "../components/DiseaseInfoCard";

export default function PatientDashboard({ name, onLogout }) {
  const [tab, setTab] = useState("scan");
  const [result, setResult] = useState(null);
  const [scanId, setScanId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);
  const [history, setHistory] = useState([]);
  const [symptoms, setSymptoms] = useState("");

  const token = localStorage.getItem("token");

  const fetchHistory = async () => {
    const res = await fetch("http://localhost:8000/patient/history", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setHistory(data);
  };

  useEffect(() => { if (tab === "history") fetchHistory(); }, [tab]);

  const handleUpload = async (file) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setPreview(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append("file", file);
    formData.append("symptoms", symptoms);
    try {
      const res = await fetch("http://localhost:8000/patient/scan", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Scan failed");
      setResult(json.data);
      setScanId(json.scan_id);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    const res = await fetch(`http://localhost:8000/patient/scan/${scanId}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DermAI_Report_${scanId}.pdf`;
    a.click();
  };

  const reset = () => {
    setResult(null);
    setPreview(null);
    setScanId(null);
    setSymptoms("");
  };

  const sevColor = { high: "#ff3b30", medium: "#ff9500", low: "#34c759" };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <span style={{ color: "#0071e3" }}>◎</span> DermAI
          </div>
          <div style={styles.tabs}>
            {["scan", "history"].map(t => (
              <button
                key={t}
                style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}
                onClick={() => { setTab(t); reset(); }}
              >
                {t === "scan" ? "New scan" : "My history"}
              </button>
            ))}
          </div>
          <div style={styles.userRow}>
            <span style={styles.userName}>👤 {name}</span>
            <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {tab === "scan" && (
          <>
            {!result && !loading && (
              <>
                <textarea
                  style={styles.symptoms}
                  placeholder="Describe your symptoms (optional) — e.g. itching, redness, duration..."
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                />
                <UploadSection onUpload={handleUpload} error={error} />
              </>
            )}
            {loading && (
              <div style={styles.loading}>
                <div style={styles.spinner} />
                <p style={styles.loadingText}>Analysing your image...</p>
              </div>
            )}
            {result && (
              <div style={styles.results}>
                <div style={styles.leftCol}>
                  <img src={preview} alt="scan" style={styles.preview} />
                  <button style={styles.pdfBtn} onClick={downloadPDF}>
                    Download PDF Report
                  </button>
                  <button style={styles.resetBtn} onClick={reset}>
                    Scan another image
                  </button>
                </div>
                <div style={styles.rightCol}>
                  <ResultCard result={result} />
                  <DiseaseInfoCard info={result.disease_info} severity={result.severity} />
                </div>
              </div>
            )}
          </>
        )}

        {tab === "history" && (
          <div style={styles.historyWrap}>
            <h2 style={styles.historyTitle}>Your scan history</h2>
            {history.length === 0 && (
              <p style={styles.empty}>No scans yet. Upload your first image!</p>
            )}
            {history.map(s => (
              <div key={s.id} style={styles.historyCard}>
                <div style={styles.historyTop}>
                  <div>
                    <span style={styles.historyDisease}>{s.prediction}</span>
                    <span style={{ ...styles.sevBadge, color: sevColor[s.severity] || "#1d1d1f" }}>
                      {s.severity} risk
                    </span>
                  </div>
                  <span style={styles.historyDate}>
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={styles.historyConf}>
                  Confidence: {(s.confidence * 100).toFixed(1)}%
                </p>
                {s.symptoms && (
                  <p style={styles.historySymptoms}>Symptoms: {s.symptoms}</p>
                )}
                {s.prescription
                  ? <div style={styles.prescriptionBox}>
                      <strong>Doctor's prescription:</strong>
                      <p>{s.prescription}</p>
                    </div>
                  : <div style={styles.pendingBox}>Awaiting doctor review...</div>
                }
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f5f5f7", fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" },
  header: { background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid #d2d2d7", position: "sticky", top: 0, zIndex: 100 },
  headerInner: { maxWidth: 1100, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 },
  logo: { fontSize: 20, fontWeight: 700, color: "#1d1d1f", letterSpacing: "-0.3px" },
  tabs: { display: "flex", gap: 4, background: "#f5f5f7", borderRadius: 10, padding: 3 },
  tab: { padding: "8px 18px", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer", background: "transparent", color: "#6e6e73" },
  tabActive: { background: "#fff", color: "#1d1d1f", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" },
  userRow: { display: "flex", alignItems: "center", gap: 12 },
  userName: { fontSize: 14, color: "#1d1d1f" },
  logoutBtn: { padding: "8px 16px", border: "1px solid #d2d2d7", borderRadius: 8, fontSize: 13, cursor: "pointer", background: "#fff", color: "#1d1d1f" },
  main: { maxWidth: 1100, margin: "0 auto", padding: "40px 24px" },
  symptoms: { width: "100%", maxWidth: 700, margin: "0 auto 20px", display: "block", padding: "14px 16px", border: "1px solid #d2d2d7", borderRadius: 12, fontSize: 14, fontFamily: "inherit", resize: "vertical", minHeight: 80, color: "#1d1d1f", boxSizing: "border-box" },
  loading: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 360, gap: 16 },
  spinner: { width: 48, height: 48, border: "3px solid #e5e5ea", borderTopColor: "#0071e3", borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  loadingText: { fontSize: 20, fontWeight: 600, color: "#1d1d1f" },
  results: { display: "flex", gap: 32, alignItems: "flex-start", flexWrap: "wrap" },
  leftCol: { flex: "0 0 300px", display: "flex", flexDirection: "column", gap: 12 },
  rightCol: { flex: 1, minWidth: 280, display: "flex", flexDirection: "column", gap: 20 },
  preview: { width: "100%", borderRadius: 20, objectFit: "cover", aspectRatio: "1/1", boxShadow: "0 4px 24px rgba(0,0,0,0.10)" },
  pdfBtn: { background: "#0071e3", color: "#fff", border: "none", borderRadius: 12, padding: "12px 20px", fontSize: 15, fontWeight: 500, cursor: "pointer" },
  resetBtn: { background: "#fff", border: "1px solid #d2d2d7", borderRadius: 12, padding: "12px 20px", fontSize: 15, fontWeight: 500, cursor: "pointer", color: "#1d1d1f" },
  historyWrap: { maxWidth: 800, margin: "0 auto" },
  historyTitle: { fontSize: 28, fontWeight: 700, color: "#1d1d1f", marginBottom: 24, letterSpacing: "-0.5px" },
  empty: { color: "#6e6e73", fontSize: 16, textAlign: "center", marginTop: 60 },
  historyCard: { background: "#fff", borderRadius: 16, padding: 24, marginBottom: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
  historyTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  historyDisease: { fontSize: 18, fontWeight: 600, color: "#1d1d1f", marginRight: 10 },
  sevBadge: { fontSize: 13, fontWeight: 500 },
  historyDate: { fontSize: 13, color: "#6e6e73" },
  historyConf: { fontSize: 14, color: "#6e6e73", margin: "4px 0" },
  historySymptoms: { fontSize: 14, color: "#3d3d3f", margin: "4px 0" },
  prescriptionBox: { background: "#f0f7ff", border: "1px solid #b5d4f4", borderRadius: 10, padding: "12px 14px", marginTop: 12, fontSize: 14, color: "#0c447c" },
  pendingBox: { background: "#f5f5f7", borderRadius: 10, padding: "10px 14px", marginTop: 12, fontSize: 13, color: "#6e6e73" },
};