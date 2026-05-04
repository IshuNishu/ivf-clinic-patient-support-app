import React, { useState, useEffect } from "react";
import PatientNavbar from "../../components/PatientNavbar";
import { getPatientAppointments, requestAppointment } from "../../services/api";

const STATUS_COLORS = { Requested: ["#fef3c7","#92400e"], Confirmed: ["#d1fae5","#065f46"], Rescheduled: ["#e0f2fe","#0369a1"], Completed: ["#f3f4f6","#374151"], Cancelled: ["#fee2e2","#991b1b"] };

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ title: "", preferredDate: "", preferredTime: "", notes: "" });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try { const { data } = await getPatientAppointments(); setAppointments(data.appointments); }
    catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await requestAppointment(form);
      setMsg({ type: "success", text: "Appointment requested! Clinic will confirm." });
      setForm({ title: "", preferredDate: "", preferredTime: "", notes: "" });
      setShowForm(false); load();
    } catch (err) { setMsg({ type: "error", text: err.response?.data?.message || "Failed." }); }
  };

  return (
    <div style={styles.page}>
      <PatientNavbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>My Appointments</h2>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Request Appointment"}</button>
        </div>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Request New Appointment</h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.row}>
                <div><label style={styles.label}>Reason/Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={styles.input} placeholder="Follicle scan" required /></div>
                <div><label style={styles.label}>Preferred Date *</label><input type="date" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} style={styles.input} required /></div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Preferred Time *</label><input type="time" value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })} style={styles.input} required /></div>
                <div><label style={styles.label}>Notes</label><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={styles.input} placeholder="Any special notes" /></div>
              </div>
              <button type="submit" style={styles.saveBtn}>Submit Request</button>
            </form>
          </div>
        )}
        {loading ? <p style={{ color: "#7c3aed" }}>Loading...</p> : appointments.length === 0 ? (
          <div style={styles.empty}>No appointments yet. Request one above!</div>
        ) : (
          <div style={styles.list}>
            {appointments.map((a) => {
              const [bg, fg] = STATUS_COLORS[a.status] || ["#f3f4f6","#374151"];
              return (
                <div key={a._id} style={styles.apptCard}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontWeight: 600, color: "#1f2937" }}>{a.title}</div>
                      <div style={{ color: "#6b7280", fontSize: "0.85rem", marginTop: "3px" }}>
                        {a.doctorId?.doctorName ? `Dr. ${a.doctorId.doctorName} · ` : ""}{a.date} at {a.time}
                      </div>
                      {a.notes && <div style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "3px" }}>📝 {a.notes}</div>}
                    </div>
                    <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: bg, color: fg }}>{a.status}</span>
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
  container: { maxWidth: "900px", margin: "0 auto", padding: "28px 20px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, margin: 0 },
  addBtn: { padding: "9px 18px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  formCard: { background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "24px" },
  formTitle: { margin: "0 0 16px", color: "#7c3aed", fontSize: "1rem", fontWeight: 600 },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "12px" },
  label: { display: "block", marginBottom: "5px", color: "#444", fontSize: "0.85rem", fontWeight: 500 },
  input: { width: "100%", padding: "9px 11px", border: "1px solid #e0d6f5", borderRadius: "7px", fontSize: "0.875rem", boxSizing: "border-box" },
  saveBtn: { padding: "10px 24px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  list: { display: "flex", flexDirection: "column", gap: "14px" },
  apptCard: { background: "#fff", borderRadius: "12px", padding: "18px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
};

export default PatientAppointments;
