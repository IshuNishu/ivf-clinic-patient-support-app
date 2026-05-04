import React, { useState, useEffect } from "react";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getDoctors, addDoctor } from "../../services/api";

const ClinicDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorName: "", specialization: "", email: "", mobile: "", availabilityNote: "" });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try { const { data } = await getDoctors(); setDoctors(data.doctors); }
    catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addDoctor(form);
      setMsg({ type: "success", text: "Doctor added!" });
      setForm({ doctorName: "", specialization: "", email: "", mobile: "", availabilityNote: "" });
      setShowForm(false); load();
    } catch (err) { setMsg({ type: "error", text: err.response?.data?.message || "Failed." }); }
  };

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Doctors ({doctors.length})</h2>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Add Doctor"}</button>
        </div>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Add New Doctor</h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.row}>
                <div><label style={styles.label}>Doctor Name *</label><input value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} style={styles.input} placeholder="Dr. Priya Sharma" required /></div>
                <div><label style={styles.label}>Specialization</label><input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} style={styles.input} placeholder="Reproductive Endocrinologist" /></div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={styles.input} placeholder="doctor@clinic.com" /></div>
                <div><label style={styles.label}>Mobile</label><input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} style={styles.input} placeholder="9876543210" /></div>
              </div>
              <label style={styles.label}>Availability Note</label>
              <input value={form.availabilityNote} onChange={(e) => setForm({ ...form, availabilityNote: e.target.value })} style={styles.input} placeholder="Mon-Sat, 10AM-5PM" />
              <button type="submit" style={styles.saveBtn}>Add Doctor</button>
            </form>
          </div>
        )}
        {loading ? <p>Loading...</p> : doctors.length === 0 ? (
          <div style={styles.empty}>No doctors added yet.</div>
        ) : (
          <div style={styles.grid}>
            {doctors.map((d) => (
              <div key={d._id} style={styles.doctorCard}>
                <div style={styles.docAvatar}>{d.doctorName?.[0] || "D"}</div>
                <div style={styles.docName}>{d.doctorName}</div>
                {d.specialization && <div style={styles.docSpec}>{d.specialization}</div>}
                {d.email && <div style={styles.docInfo}>✉️ {d.email}</div>}
                {d.mobile && <div style={styles.docInfo}>📞 {d.mobile}</div>}
                {d.availabilityNote && <div style={styles.docAvail}>🕐 {d.availabilityNote}</div>}
                <span style={{ ...styles.statusBadge, background: d.status === "Active" ? "#d1fae5" : "#f3f4f6", color: d.status === "Active" ? "#065f46" : "#6b7280" }}>{d.status}</span>
              </div>
            ))}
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
  addBtn: { padding: "9px 18px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  formCard: { background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "24px" },
  formTitle: { margin: "0 0 16px", color: "#0ea5e9", fontSize: "1rem", fontWeight: 600 },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "12px" },
  label: { display: "block", marginBottom: "5px", color: "#444", fontSize: "0.85rem", fontWeight: 500 },
  input: { width: "100%", padding: "9px 11px", border: "1px solid #bae6fd", borderRadius: "7px", fontSize: "0.875rem", boxSizing: "border-box", marginBottom: "4px" },
  saveBtn: { marginTop: "8px", padding: "10px 24px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" },
  doctorCard: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", textAlign: "center" },
  docAvatar: { width: "56px", height: "56px", borderRadius: "50%", background: "#0ea5e9", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", fontWeight: 700, margin: "0 auto 12px" },
  docName: { fontWeight: 700, color: "#1f2937", fontSize: "1rem", marginBottom: "4px" },
  docSpec: { color: "#0ea5e9", fontSize: "0.85rem", fontWeight: 500, marginBottom: "8px" },
  docInfo: { color: "#6b7280", fontSize: "0.82rem", marginBottom: "3px" },
  docAvail: { color: "#9ca3af", fontSize: "0.8rem", marginTop: "4px", fontStyle: "italic" },
  statusBadge: { display: "inline-block", padding: "3px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, marginTop: "12px" },
};

export default ClinicDoctors;
