import { useState, useEffect } from "react";

export default function DoctorDashboard({ name, onLogout }) {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [prescription, setPrescription] = useState("");
  const [stats, setStats] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const token = localStorage.getItem("token");

  const fetchPatients = async () => {
    const res = await fetch("http://localhost:8000/doctor/patients", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setPatients(data);
  };

  const fetchStats = async () => {
    const res = await fetch("http://localhost:8000/doctor/stats", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setStats(data);
  };

  useEffect(() => { fetchPatients(); fetchStats(); }, []);

  const selectPatient = (p) => {
    setSelected(p);
    setPrescription(p.prescription || "");
    setSaved(false);
  };

  const savePrescription = async () => {
    setSaving(true);
    await fetch(`http://localhost:8000/doctor/scan/${selected.id}/prescribe`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prescription }),
    });
    setSaving(false);
    setSaved(true);
    fetchPatients();
    fetchStats();
  };

  const sevColor = { high: "#ff3b30", medium: "#ff9500", low: "#34c759" };
  const sevBg = { high: "#fff2f2", medium: "#fff8f0", low: "#f6fff8" };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <span style={{ color: "#0071e3" }}>◎</span> DermAI
            <span style={styles.doctorBadge}>Doctor Portal</span>
          </div>
          <div style={styles.userRow}>
            <span style={styles.userName}>⚕ Dr. {name}</span>
            <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {stats && (
          <div style={styles.statsRow}>
            {[
              { label: "Total scans", value: stats.total_scans, color: "#0071e3" },
              { label: "Patients", value: stats.total_patients, color: "#5856d6" },
              { label: "Pending review", value: stats.pending, color: "#ff9500" },
              { label: "High risk", value: stats.high_risk, color: "#ff3b30" },
            ].map(s => (
              <div key={s.label} style={styles.statCard}>
                <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div style={styles.content}>
          <div style={styles.patientList}>
            <h3 style={styles.listTitle}>All patients</h3>
            {patients.length === 0 && (
              <p style={styles.empty}>No patients yet.</p>
            )}
            {patients.map(p => (
              <div
                key={p.id}
                style={{ ...styles.patientCard, ...(selected?.id === p.id ? styles.patientCardActive : {}) }}
                onClick={() => selectPatient(p)}
              >
                <div style={styles.patientTop}>
                  <span style={styles.patientName}>{p.patient_name}</span>
                  <span style={{ ...styles.sevDot, background: sevColor[p.severity] || "#888" }} />
                </div>
                <div style={styles.patientDisease}>{p.prediction}</div>
                <div style={styles.patientMeta}>
                  {new Date(p.created_at).toLocaleDateString()} · {p.reviewed ? "✅ Reviewed" : "⏳ Pending"}
                </div>
              </div>
            ))}
          </div>

          <div style={styles.detail}>
            {!selected && (
              <div style={styles.emptyDetail}>
                <p>Select a patient from the list to view their scan and write a prescription.</p>
              </div>
            )}
            {selected && (
              <>
                <div style={styles.detailHeader}>
                  <div>
                    <h2 style={styles.detailName}>{selected.patient_name}</h2>
                    <p style={styles.detailEmail}>{selected.patient_email}</p>
                  </div>
                  <div style={{ ...styles.sevBadge, background: sevBg[selected.severity], color: sevColor[selected.severity] }}>
                    {selected.severity} risk
                  </div>
                </div>

                <img
                  src={`http://localhost:8000/doctor/scan/${selected.id}/image?auth=${token}`}
                  alt="scan"
                  style={styles.scanImage}
                  onError={e => e.target.style.display = "none"}
                />

                <div style={styles.infoGrid}>
                  <div style={styles.infoBox}>
                    <div style={styles.infoLabel}>Diagnosis</div>
                    <div style={styles.infoValue}>{selected.prediction}</div>
                  </div>
                  <div style={styles.infoBox}>
                    <div style={styles.infoLabel}>Confidence</div>
                    <div style={styles.infoValue}>{(selected.confidence * 100).toFixed(1)}%</div>
                  </div>
                </div>

                {selected.symptoms && (
                  <div style={styles.symptomsBox}>
                    <div style={styles.infoLabel}>Patient symptoms</div>
                    <p style={styles.symptomsText}>{selected.symptoms}</p>
                  </div>
                )}

                <div style={styles.prescriptionSection}>
                  <div style={styles.infoLabel}>Write prescription</div>
                  <textarea
                    style={styles.prescriptionInput}
                    placeholder="Write your prescription here — medications, dosage, advice, follow-up instructions..."
                    value={prescription}
                    onChange={e => { setPrescription(e.target.value); setSaved(false); }}
                  />
                  <button
                    style={{ ...styles.saveBtn, ...(saved ? styles.saveBtnDone : {}) }}
                    onClick={savePrescription}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : saved ? "Prescription saved!" : "Send prescription to patient"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f5f5f7", fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" },
  header: { background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid #d2d2d7", position: "sticky", top: 0, zIndex: 100 },
  headerInner: { maxWidth: 1200, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { fontSize: 20, fontWeight: 700, color: "#1d1d1f", display: "flex", alignItems: "center", gap: 8 },
  doctorBadge: { fontSize: 12, background: "#e8f4fd", color: "#0071e3", padding: "3px 10px", borderRadius: 20, fontWeight: 500 },
  userRow: { display: "flex", alignItems: "center", gap: 12 },
  userName: { fontSize: 14, color: "#1d1d1f" },
  logoutBtn: { padding: "8px 16px", border: "1px solid #d2d2d7", borderRadius: 8, fontSize: 13, cursor: "pointer", background: "#fff", color: "#1d1d1f" },
  main: { maxWidth: 1200, margin: "0 auto", padding: "32px 24px" },
  statsRow: { display: "flex", gap: 16, marginBottom: 32, flexWrap: "wrap" },
  statCard: { background: "#fff", borderRadius: 16, padding: "20px 24px", flex: "1 1 160px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
  statValue: { fontSize: 36, fontWeight: 700, letterSpacing: "-1px" },
  statLabel: { fontSize: 13, color: "#6e6e73", marginTop: 4 },
  content: { display: "flex", gap: 24, alignItems: "flex-start" },
  patientList: { flex: "0 0 300px", background: "#fff", borderRadius: 20, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", maxHeight: "75vh", overflowY: "auto" },
  listTitle: { fontSize: 16, fontWeight: 600, color: "#1d1d1f", marginBottom: 16 },
  empty: { color: "#6e6e73", fontSize: 14, textAlign: "center", marginTop: 40 },
  patientCard: { padding: "14px 16px", borderRadius: 12, marginBottom: 8, cursor: "pointer", border: "1px solid #e5e5ea", transition: "all 0.15s" },
  patientCardActive: { background: "#f0f7ff", borderColor: "#85b7eb" },
  patientTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  patientName: { fontSize: 14, fontWeight: 600, color: "#1d1d1f" },
  sevDot: { width: 8, height: 8, borderRadius: "50%" },
  patientDisease: { fontSize: 13, color: "#6e6e73", marginBottom: 4 },
  patientMeta: { fontSize: 11, color: "#aeaeb2" },
  detail: { flex: 1, background: "#fff", borderRadius: 20, padding: 28, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", minHeight: 400 },
  emptyDetail: { display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#6e6e73", fontSize: 15, textAlign: "center" },
  detailHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  detailName: { fontSize: 24, fontWeight: 700, color: "#1d1d1f", margin: "0 0 4px", letterSpacing: "-0.5px" },
  detailEmail: { fontSize: 14, color: "#6e6e73", margin: 0 },
  sevBadge: { borderRadius: 20, padding: "6px 14px", fontSize: 13, fontWeight: 600 },
  scanImage: { width: "100%", maxWidth: 280, borderRadius: 16, objectFit: "cover", aspectRatio: "1/1", marginBottom: 20 },
  infoGrid: { display: "flex", gap: 12, marginBottom: 16 },
  infoBox: { background: "#f5f5f7", borderRadius: 12, padding: "12px 16px", flex: 1 },
  infoLabel: { fontSize: 11, color: "#6e6e73", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 },
  infoValue: { fontSize: 16, fontWeight: 600, color: "#1d1d1f" },
  symptomsBox: { background: "#f5f5f7", borderRadius: 12, padding: "12px 16px", marginBottom: 16 },
  symptomsText: { fontSize: 14, color: "#3d3d3f", margin: "6px 0 0", lineHeight: 1.5 },
  prescriptionSection: { marginTop: 8 },
  prescriptionInput: { width: "100%", minHeight: 120, padding: "14px 16px", border: "1px solid #d2d2d7", borderRadius: 12, fontSize: 14, fontFamily: "inherit", resize: "vertical", color: "#1d1d1f", boxSizing: "border-box", marginTop: 8, marginBottom: 12 },
  saveBtn: { background: "#0071e3", color: "#fff", border: "none", borderRadius: 12, padding: "14px 24px", fontSize: 15, fontWeight: 500, cursor: "pointer", width: "100%" },
  saveBtnDone: { background: "#34c759" },
};