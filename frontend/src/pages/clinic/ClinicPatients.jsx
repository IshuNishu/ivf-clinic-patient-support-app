import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getClinicPatients, addClinicPatient, getDoctors, updatePatientStage, assignDoctor } from "../../services/api";

const STAGES = ["Consultation","Tests","Stimulation","Egg Retrieval","Embryo Transfer","Pregnancy Test","Follow-up"];

const ClinicPatients = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ email: "", doctorId: "", treatmentStage: "Consultation", clinicNotes: "" });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [pRes, dRes] = await Promise.all([getClinicPatients(), getDoctors()]);
      setPatients(pRes.data.patients);
      setDoctors(dRes.data.doctors);
    } catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addClinicPatient(form);
      setMsg({ type: "success", text: "Patient linked to clinic!" });
      setForm({ email: "", doctorId: "", treatmentStage: "Consultation", clinicNotes: "" });
      setShowForm(false); load();
    } catch (err) { setMsg({ type: "error", text: err.response?.data?.message || "Failed." }); }
  };

  const handleStageChange = async (id, stage) => {
    try { await updatePatientStage(id, stage); load(); }
    catch { setMsg({ type: "error", text: "Stage update failed." }); }
  };

  const handleDoctorAssign = async (id, doctorId) => {
    try { await assignDoctor(id, doctorId); load(); }
    catch { setMsg({ type: "error", text: "Doctor assign failed." }); }
  };

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Patients ({patients.length})</h2>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Add Patient"}</button>
        </div>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Link Patient to Clinic</h3>
            <form onSubmit={handleAdd}>
              <div style={styles.row}>
                <div><label style={styles.label}>Patient Email *</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={styles.input} placeholder="patient@email.com" required /></div>
                <div><label style={styles.label}>Assign Doctor</label>
                  <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} style={styles.input}>
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>{d.doctorName}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.row}>
                <div><label style={styles.label}>Treatment Stage</label>
                  <select value={form.treatmentStage} onChange={(e) => setForm({ ...form, treatmentStage: e.target.value })} style={styles.input}>
                    {STAGES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label style={styles.label}>Clinic Notes</label><input value={form.clinicNotes} onChange={(e) => setForm({ ...form, clinicNotes: e.target.value })} style={styles.input} placeholder="Initial consultation notes" /></div>
              </div>
              <button type="submit" style={styles.saveBtn}>Link Patient</button>
            </form>
          </div>
        )}
        {loading ? <p>Loading...</p> : patients.length === 0 ? (
          <div style={styles.empty}>No patients linked yet. Add patients above.</div>
        ) : (
          <div style={styles.list}>
            {patients.map((p) => (
              <div key={p._id} style={styles.patientCard}>
                <div style={styles.patientTop}>
                  <div style={styles.avatar}>{p.userId?.name?.[0] || "P"}</div>
                  <div style={{ flex: 1 }}>
                    <div style={styles.patientName}>{p.userId?.name || "Unknown"}</div>
                    <div style={styles.patientEmail}>{p.userId?.email} · {p.userId?.mobile}</div>
                  </div>
                  <button style={styles.viewBtn} onClick={() => navigate(`/clinic/patients/${p._id}`)}>View Details →</button>
                </div>
                <div style={styles.patientMeta}>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Stage</span>
                    <select value={p.treatmentStage} onChange={(e) => handleStageChange(p._id, e.target.value)} style={styles.metaSelect}>
                      {STAGES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Doctor</span>
                    <select value={p.doctorId?._id || ""} onChange={(e) => handleDoctorAssign(p._id, e.target.value)} style={styles.metaSelect}>
                      <option value="">Unassigned</option>
                      {doctors.map(d => <option key={d._id} value={d._id}>{d.doctorName}</option>)}
                    </select>
                  </div>
                  {p.clinicNotes && <div style={styles.metaItem}><span style={styles.metaLabel}>Notes</span><span style={{ fontSize: "0.85rem", color: "#374151" }}>{p.clinicNotes}</span></div>}
                </div>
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
  input: { width: "100%", padding: "9px 11px", border: "1px solid #bae6fd", borderRadius: "7px", fontSize: "0.875rem", boxSizing: "border-box" },
  saveBtn: { padding: "10px 24px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  list: { display: "flex", flexDirection: "column", gap: "14px" },
  patientCard: { background: "#fff", borderRadius: "12px", padding: "18px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  patientTop: { display: "flex", alignItems: "center", gap: "14px", marginBottom: "14px" },
  avatar: { width: "44px", height: "44px", borderRadius: "50%", background: "#0ea5e9", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: 700, flexShrink: 0 },
  patientName: { fontWeight: 700, color: "#1f2937", fontSize: "1rem" },
  patientEmail: { color: "#6b7280", fontSize: "0.85rem", marginTop: "2px" },
  viewBtn: { padding: "6px 14px", background: "#e0f2fe", color: "#0369a1", border: "none", borderRadius: "7px", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem", whiteSpace: "nowrap" },
  patientMeta: { display: "flex", gap: "20px", flexWrap: "wrap", paddingTop: "12px", borderTop: "1px solid #f0f9ff" },
  metaItem: { display: "flex", flexDirection: "column", gap: "4px" },
  metaLabel: { color: "#9ca3af", fontSize: "0.75rem", fontWeight: 500 },
  metaSelect: { padding: "5px 8px", border: "1px solid #bae6fd", borderRadius: "6px", fontSize: "0.85rem", cursor: "pointer" },
};

export default ClinicPatients;
