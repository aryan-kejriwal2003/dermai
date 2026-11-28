import { useState, useRef } from "react";

export default function UploadSection({ onUpload, error }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFile = (file) => {
    if (file && file.type.startsWith("image/")) onUpload(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.hero}>
        <h1 style={styles.title}>Skin disease detection</h1>
        <p style={styles.subtitle}>
          Upload a clear photo of the affected skin area. Our AI will analyse it
          and provide a preliminary assessment across 7 conditions.
        </p>
      </div>

      <div
        style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneDrag : {}) }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div style={styles.uploadIcon}>↑</div>
        <p style={styles.dropText}>Drop your image here</p>
        <p style={styles.dropSub}>or click to browse — JPG, PNG, WEBP up to 10MB</p>
        <button style={styles.browseBtn} onClick={(e) => { e.stopPropagation(); inputRef.current.click(); }}>
          Choose image
        </button>
      </div>

      {error && (
        <div style={styles.error}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <div style={styles.conditions}>
        <p style={styles.condLabel}>Detects 7 conditions</p>
        <div style={styles.pills}>
          {["Melanoma", "Melanocytic nevi", "Basal cell carcinoma", "Actinic keratosis", "Benign keratosis", "Vascular lesion", "Dermatofibroma"].map(c => (
            <span key={c} style={styles.pill}>{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 700, margin: "0 auto" },
  hero: { textAlign: "center", marginBottom: 40 },
  title: {
    fontSize: 48,
    fontWeight: 700,
    color: "#1d1d1f",
    letterSpacing: "-1px",
    margin: "0 0 16px",
    lineHeight: 1.1,
  },
  subtitle: {
    fontSize: 18,
    color: "#6e6e73",
    lineHeight: 1.6,
    margin: 0,
  },
  dropzone: {
    background: "#fff",
    border: "2px dashed #d2d2d7",
    borderRadius: 20,
    padding: "60px 40px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  dropzoneDrag: {
    borderColor: "#0071e3",
    background: "#f0f7ff",
  },
  uploadIcon: {
    fontSize: 40,
    color: "#0071e3",
    marginBottom: 16,
    fontWeight: 300,
  },
  dropText: {
    fontSize: 20,
    fontWeight: 600,
    color: "#1d1d1f",
    margin: "0 0 8px",
  },
  dropSub: {
    fontSize: 14,
    color: "#6e6e73",
    margin: "0 0 24px",
  },
  browseBtn: {
    background: "#0071e3",
    color: "#fff",
    border: "none",
    borderRadius: 980,
    padding: "12px 28px",
    fontSize: 15,
    fontWeight: 500,
    cursor: "pointer",
  },
  error: {
    marginTop: 16,
    background: "#fff2f2",
    border: "1px solid #ffb3b3",
    borderRadius: 12,
    padding: "12px 16px",
    color: "#c0392b",
    fontSize: 14,
  },
  conditions: { marginTop: 40 },
  condLabel: {
    fontSize: 13,
    color: "#6e6e73",
    textAlign: "center",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  pills: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  pill: {
    background: "#fff",
    border: "1px solid #d2d2d7",
    borderRadius: 980,
    padding: "6px 14px",
    fontSize: 13,
    color: "#1d1d1f",
  },
};