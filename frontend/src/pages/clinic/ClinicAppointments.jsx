import React, { useState, useEffect } from "react";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getClinicAppointments, createClinicAppointment, updateClinicAppointment, deleteClinicAppointment, getClinicPatients, getDoctors } from "../../services/api";

const STATUS_COLORS = { Requested: ["#fef3c7","#92400e"], Confirmed: ["#d1fae5","#065f46"], Rescheduled: ["#e0f2fe","#0369a1"], Completed: ["#f3f4f6","#374151"], Cancelled: ["#fee2e2","#991b1b"] };

const ClinicAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patientId: "", doctorId: "", title: "", date: "", time: "", status: "Confirmed", notes: "" });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [aRes, pRes, dRes] = await Promise.all([getClinicAppointments(), getClinicPatients(), getDoctors()]);
      setAppointments(aRes.data.appointments);
      setPatients(pRes.data.patients);
      setDoctors(dRes.data.doctors);
    } catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createClinicAppointment({
  ...form,
  doctorId: form.doctorId || undefined,
});
      setMsg({ type: "success", text: "Appointment created!" });
      setForm({ patientId: "", doctorId: "", title: "", date: "", time: "", status: "Confirmed", notes: "" });
      setShowForm(false); load();
    } catch (err) { setMsg({ type: "error", text: err.response?.data?.message || "Failed." }); }
  };

  const handleStatusChange = async (id, status) => {
    try { await updateClinicAppointment(id, { status }); load(); }
    catch { setMsg({ type: "error", text: "Update failed." }); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    try { await deleteClinicAppointment(id); load(); }
    catch { setMsg({ type: "error", text: "Delete failed." }); }
  };

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Appointments ({appointments.length})</h2>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Create Appointment"}</button>
        </div>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>New Appointment</h3>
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
                <div><label style={styles.label}>Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={styles.input} placeholder="Follicle Scan" required /></div>
                <div><label style={styles.label}>Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={styles.input}>
                    {["Confirmed","Requested","Rescheduled","Completed","Cancelled"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Date *</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} style={styles.input} required /></div>
                <div><label style={styles.label}>Time *</label><input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} style={styles.input} required /></div>
              </div>
              <label style={styles.label}>Notes</label>
              <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={styles.input} placeholder="Additional notes" />
              <button type="submit" style={styles.saveBtn}>Create Appointment</button>
            </form>
          </div>
        )}
        {loading ? <p>Loading...</p> : appointments.length === 0 ? (
          <div style={styles.empty}>No appointments yet.</div>
        ) : (
          <div style={styles.list}>
            {appointments.map((a) => {
              const [bg, fg] = STATUS_COLORS[a.status] || ["#f3f4f6","#374151"];
              return (
                <div key={a._id} style={styles.apptCard}>
                  <div style={styles.apptTop}>
                    <div>
                      <div style={styles.apptTitle}>{a.title}</div>
                      <div style={styles.apptSub}>{a.patientId?.userId?.name || "Patient"} · {a.doctorId?.doctorName ? `Dr. ${a.doctorId.doctorName} · ` : ""}{a.date} at {a.time}</div>
                      {a.notes && <div style={styles.apptNotes}>📝 {a.notes}</div>}
                    </div>
                    <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: bg, color: fg }}>{a.status}</span>
                  </div>
                  <div style={styles.apptActions}>
                    <select value={a.status} onChange={(e) => handleStatusChange(a._id, e.target.value)} style={styles.statusSelect}>
                      {["Requested","Confirmed","Rescheduled","Completed","Cancelled"].map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button style={styles.deleteBtn} onClick={() => handleDelete(a._id)}>Delete</button>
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
  input: { width: "100%", padding: "9px 11px", border: "1px solid #bae6fd", borderRadius: "7px", fontSize: "0.875rem", boxSizing: "border-box" },
  saveBtn: { marginTop: "8px", padding: "10px 24px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  list: { display: "flex", flexDirection: "column", gap: "14px" },
  apptCard: { background: "#fff", borderRadius: "12px", padding: "18px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  apptTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" },
  apptTitle: { fontWeight: 600, color: "#1f2937", fontSize: "1rem" },
  apptSub: { color: "#6b7280", fontSize: "0.85rem", marginTop: "3px" },
  apptNotes: { color: "#9ca3af", fontSize: "0.8rem", marginTop: "3px" },
  apptActions: { display: "flex", gap: "8px", alignItems: "center" },
  statusSelect: { padding: "6px 10px", border: "1px solid #bae6fd", borderRadius: "7px", fontSize: "0.8rem", cursor: "pointer" },
  deleteBtn: { padding: "6px 14px", background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "7px", cursor: "pointer", fontWeight: 600, fontSize: "0.8rem" },
};

export default ClinicAppointments;
