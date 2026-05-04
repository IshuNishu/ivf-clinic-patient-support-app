import React, { useState, useEffect } from "react";
import PatientNavbar from "../../components/PatientNavbar";
import { getPatientQuestions, addPatientQuestion } from "../../services/api";

const STATUS_COLORS = { Open: ["#fef3c7","#92400e"], Replied: ["#d1fae5","#065f46"], Closed: ["#f3f4f6","#374151"] };
const CAT_COLORS = { General: "#7c3aed", Medicine: "#10b981", Appointment: "#0ea5e9", Treatment: "#f59e0b" };

const PatientQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({ content: "", category: "General" });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = async () => {
    try { const { data } = await getPatientQuestions(); setQuestions(data.questions); }
    catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) return;
    try {
      await addPatientQuestion(form);
      setMsg({ type: "success", text: "Question submitted!" });
      setForm({ content: "", category: "General" }); load();
    } catch (err) { setMsg({ type: "error", text: err.response?.data?.message || "Failed." }); }
  };

  return (
    <div style={styles.page}>
      <PatientNavbar />
      <div style={styles.container}>
        <h2 style={styles.title}>Questions & Doctor Replies</h2>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>❓ Ask a Question</h3>
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Category</label>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
              {["General","Medicine","Appointment","Treatment"].map(c => (
                <button key={c} type="button" onClick={() => setForm({ ...form, category: c })}
                  style={{ padding: "6px 14px", border: "none", borderRadius: "20px", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, background: form.category === c ? CAT_COLORS[c] : "#f3f4f6", color: form.category === c ? "#fff" : "#6b7280" }}>
                  {c}
                </button>
              ))}
            </div>
            <label style={styles.label}>Your question</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} style={styles.textarea} placeholder="What should I eat during the stimulation phase?" rows={3} required />
            <button type="submit" style={styles.saveBtn}>Submit Question</button>
          </form>
        </div>
        {loading ? <p>Loading...</p> : questions.length === 0 ? (
          <div style={styles.empty}>No questions yet. Ask something above!</div>
        ) : (
          <div style={styles.list}>
            {questions.map((q) => {
              const [sbg, sfg] = STATUS_COLORS[q.status] || ["#f3f4f6","#374151"];
              return (
                <div key={q._id} style={styles.qCard}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ padding: "3px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: CAT_COLORS[q.category] + "22", color: CAT_COLORS[q.category] }}>{q.category}</span>
                    <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: sbg, color: sfg }}>{q.status}</span>
                  </div>
                  <p style={{ color: "#374151", fontSize: "0.95rem", margin: "0 0 8px", fontWeight: 500 }}>{q.content}</p>
                  <p style={{ color: "#9ca3af", fontSize: "0.78rem", margin: "0 0 10px" }}>{new Date(q.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  {q.replies && q.replies.length > 0 && (
                    <div style={{ borderTop: "1px solid #f0eaf8", paddingTop: "10px" }}>
                      <p style={{ color: "#7c3aed", fontSize: "0.82rem", fontWeight: 600, margin: "0 0 6px" }}>🏥 Doctor/Clinic Reply:</p>
                      {q.replies.map((r, i) => (
                        <div key={i} style={{ background: "#f3e8ff", padding: "10px 14px", borderRadius: "8px", marginBottom: "6px" }}>
                          <p style={{ margin: "0 0 4px", color: "#1f2937", fontSize: "0.9rem" }}>{r.reply}</p>
                          <p style={{ margin: 0, color: "#9ca3af", fontSize: "0.75rem" }}>— {r.repliedByName} · {new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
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
  container: { maxWidth: "780px", margin: "0 auto", padding: "28px 20px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, marginBottom: "20px" },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  formCard: { background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "24px" },
  formTitle: { margin: "0 0 16px", color: "#7c3aed", fontSize: "1rem", fontWeight: 600 },
  label: { display: "block", marginBottom: "8px", color: "#444", fontSize: "0.875rem", fontWeight: 500 },
  textarea: { width: "100%", padding: "10px 12px", border: "1px solid #e0d6f5", borderRadius: "8px", fontSize: "0.9rem", boxSizing: "border-box", resize: "vertical" },
  saveBtn: { marginTop: "12px", padding: "10px 24px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  list: { display: "flex", flexDirection: "column", gap: "14px" },
  qCard: { background: "#fff", borderRadius: "12px", padding: "18px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
};

export default PatientQuestions;
