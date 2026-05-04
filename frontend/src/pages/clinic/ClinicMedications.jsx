import React, { useState, useEffect } from "react";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getClinicMedications, assignMedication, updateClinicMedication, deleteClinicMedication, getClinicPatients, getDoctors } from "../../services/api";

const STATUS_COLORS = { Pending: ["#fef3c7","#92400e"], Taken: ["#d1fae5","#065f46"], Missed: ["#fee2e2","#991b1b"] };

const ClinicMedications = () => {
  const [meds, setMeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patientId: "", doctorId: "", medicineName: "", dosage: "", time: "", instructions: "", startDate: "", endDate: "" });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [mRes, pRes, dRes] = await Promise.all([getClinicMedications(), getClinicPatients(), getDoctors()]);
      setMeds(mRes.data.medications);
      setPatients(pRes.data.patients);
      setDoctors(dRes.data.doctors);
    } catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await assignMedication({
  ...form,
  doctorId: form.doctorId || undefined,
});
      setMsg({ type: "success", text: "Medication assigned!" });
      setForm({ patientId: "", doctorId: "", medicineName: "", dosage: "", time: "", instructions: "", startDate: "", endDate: "" });
      setShowForm(false); load();
    } catch (err) { setMsg({ type: "error", text: err.response?.data?.message || "Failed." }); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medication?")) return;
    try { await deleteClinicMedication(id); load(); }
    catch { setMsg({ type: "error", text: "Delete failed." }); }
  };

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Medications ({meds.length})</h2>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Assign Medication"}</button>
        </div>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Assign Medication to Patient</h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.row}>
                <div><label style={styles.label}>Patient *</label>
                  <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} style={styles.input} required>
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.userId?.name}</option>)}
                  </select>
                </div>
                <div><label style={styles.label}>Doctor</label>
                  <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} style={styles.input}>
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>{d.doctorName}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Medicine Name *</label><input value={form.medicineName} onChange={(e) => setForm({ ...form, medicineName: e.target.value })} style={styles.input} placeholder="Demo Medicine" required /></div>
                <div><label style={styles.label}>Dosage *</label><input value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} style={styles.input} placeholder="1 tablet" required /></div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Time *</label><input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} style={styles.input} required /></div>
                <div><label style={styles.label}>Instructions</label><input value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} style={styles.input} placeholder="Take after breakfast" /></div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Start Date</label><input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} style={styles.input} /></div>
                <div><label style={styles.label}>End Date</label><input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} style={styles.input} /></div>
              </div>
              <button type="submit" style={styles.saveBtn}>Assign Medication</button>
            </form>
          </div>
        )}
        {loading ? <p>Loading...</p> : meds.length === 0 ? (
          <div style={styles.empty}>No medications assigned yet.</div>
        ) : (
          <div style={styles.grid}>
            {meds.map((m) => {
              const [bg, fg] = STATUS_COLORS[m.status] || ["#f3f4f6","#374151"];
              return (
                <div key={m._id} style={styles.medCard}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                    <span style={{ fontSize: "1.4rem" }}>💊</span>
                    <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 600, background: bg, color: fg }}>{m.status}</span>
                  </div>
                  <div style={{ fontWeight: 700, color: "#1f2937", marginBottom: "4px" }}>{m.medicineName}</div>
                  <div style={{ color: "#6b7280", fontSize: "0.85rem" }}>{m.dosage} · {m.time}</div>
                  {m.patientId?.userId?.name && <div style={{ color: "#0ea5e9", fontSize: "0.8rem", marginTop: "4px" }}>👤 {m.patientId.userId.name}</div>}
                  {m.instructions && <div style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "3px", fontStyle: "italic" }}>{m.instructions}</div>}
                  {(m.startDate || m.endDate) && <div style={{ color: "#9ca3af", fontSize: "0.78rem", marginTop: "3px" }}>{m.startDate} → {m.endDate}</div>}
                  <button style={styles.deleteBtn} onClick={() => handleDelete(m._id)}>Delete</button>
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
  page: { minHeight: "100vh", background: "#f0f9ff" },
  container: { maxWidth: "1000px", margin: "0 auto", padding: "28px 20px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, margin: 0 },
  addBtn: { padding: "9px 18px", background: "#10b981", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  formCard: { background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "24px" },
  formTitle: { margin: "0 0 16px", color: "#10b981", fontSize: "1rem", fontWeight: 600 },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "12px" },
  label: { display: "block", marginBottom: "5px", color: "#444", fontSize: "0.85rem", fontWeight: 500 },
  input: { width: "100%", padding: "9px 11px", border: "1px solid #d1fae5", borderRadius: "7px", fontSize: "0.875rem", boxSizing: "border-box" },
  saveBtn: { marginTop: "8px", padding: "10px 24px", background: "#10b981", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px" },
  medCard: { background: "#fff", borderRadius: "12px", padding: "18px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  deleteBtn: { marginTop: "12px", padding: "5px 14px", background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 },
};

export default ClinicMedications;
