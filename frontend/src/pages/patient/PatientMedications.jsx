import React, { useState, useEffect } from "react";
import PatientNavbar from "../../components/PatientNavbar";
import { getPatientMedications, updateMedicationStatus } from "../../services/api";

const STATUS_COLORS = { Pending: ["#fef3c7","#92400e"], Taken: ["#d1fae5","#065f46"], Missed: ["#fee2e2","#991b1b"] };

const PatientMedications = () => {
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = async () => {
    try { const { data } = await getPatientMedications(); setMeds(data.medications); }
    catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleStatus = async (id, status) => {
    try { await updateMedicationStatus(id, status); load(); }
    catch { setMsg({ type: "error", text: "Update failed." }); }
  };

  return (
    <div style={styles.page}>
      <PatientNavbar />
      <div style={styles.container}>
        <h2 style={styles.title}>My Medications</h2>
        <p style={styles.subtitle}>Medications assigned by your clinic/doctor. Mark each one as taken or missed.</p>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {loading ? <p style={{ color: "#10b981" }}>Loading...</p> : meds.length === 0 ? (
          <div style={styles.empty}>No medications assigned yet. Your clinic will assign medications.</div>
        ) : (
          <div style={styles.grid}>
            {meds.map((m) => {
              const [bg, fg] = STATUS_COLORS[m.status] || ["#f3f4f6","#374151"];
              return (
                <div key={m._id} style={styles.medCard}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                    <span style={{ fontSize: "1.6rem" }}>💊</span>
                    <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 600, background: bg, color: fg }}>{m.status}</span>
                  </div>
                  <div style={{ fontWeight: 700, color: "#1f2937", fontSize: "1rem", marginBottom: "4px" }}>{m.medicineName}</div>
                  <div style={{ color: "#6b7280", fontSize: "0.85rem" }}>{m.dosage} · {m.time}</div>
                  {m.instructions && <div style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "4px", fontStyle: "italic" }}>{m.instructions}</div>}
                  <div style={{ display: "flex", gap: "6px", marginTop: "14px", flexWrap: "wrap" }}>
                    <button style={{ padding: "5px 12px", background: "#d1fae5", color: "#065f46", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" }} onClick={() => handleStatus(m._id, "Taken")}>✓ Taken</button>
                    <button style={{ padding: "5px 12px", background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" }} onClick={() => handleStatus(m._id, "Missed")}>✗ Missed</button>
                    <button style={{ padding: "5px 12px", background: "#fef3c7", color: "#92400e", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" }} onClick={() => handleStatus(m._id, "Pending")}>↺ Reset</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: "100vh", background: "#f8f5ff" },
  container: { maxWidth: "1000px", margin: "0 auto", padding: "28px 20px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, marginBottom: "6px" },
  subtitle: { color: "#6b7280", fontSize: "0.9rem", marginBottom: "20px" },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px" },
  medCard: { background: "#fff", borderRadius: "12px", padding: "18px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
};

export default PatientMedications;
