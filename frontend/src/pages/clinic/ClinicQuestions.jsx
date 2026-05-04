import React, { useState, useEffect } from "react";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getClinicQuestions, replyToQuestion, updateQuestionStatus } from "../../services/api";

const STATUS_COLORS = { Open: ["#fef3c7","#92400e"], Replied: ["#d1fae5","#065f46"], Closed: ["#f3f4f6","#374151"] };
const CAT_COLORS = { General: "#7c3aed", Medicine: "#10b981", Appointment: "#0ea5e9", Treatment: "#f59e0b" };

const ClinicQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [replyForms, setReplyForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [filter, setFilter] = useState("All");

  const load = async () => {
    try { const { data } = await getClinicQuestions(); setQuestions(data.questions); }
    catch { setMsg({ type: "error", text: "Failed to load." }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleReply = async (id) => {
    const reply = replyForms[id];
    if (!reply?.trim()) return;
    try {
      await replyToQuestion(id, reply);
      setMsg({ type: "success", text: "Reply sent!" });
      setReplyForms({ ...replyForms, [id]: "" });
      load();
    } catch { setMsg({ type: "error", text: "Reply failed." }); }
  };

  const handleStatusChange = async (id, status) => {
    try { await updateQuestionStatus(id, status); load(); }
    catch { setMsg({ type: "error", text: "Status update failed." }); }
  };

  const filtered = filter === "All" ? questions : questions.filter(q => q.status === filter);

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Patient Questions ({questions.length})</h2>
          <div style={{ display: "flex", gap: "8px" }}>
            {["All","Open","Replied","Closed"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: "6px 14px", border: "none", borderRadius: "20px", cursor: "pointer", fontWeight: 600, fontSize: "0.82rem", background: filter === f ? "#0ea5e9" : "#f3f4f6", color: filter === f ? "#fff" : "#6b7280" }}>{f}</button>
            ))}
          </div>
        </div>
        {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
        {loading ? <p>Loading...</p> : filtered.length === 0 ? (
          <div style={styles.empty}>No questions found.</div>
        ) : (
          <div style={styles.list}>
            {filtered.map((q) => {
              const [sbg, sfg] = STATUS_COLORS[q.status] || ["#f3f4f6","#374151"];
              return (
                <div key={q._id} style={styles.qCard}>
                  <div style={styles.qTop}>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ padding: "3px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: CAT_COLORS[q.category] + "22", color: CAT_COLORS[q.category] }}>{q.category}</span>
                      <span style={{ color: "#9ca3af", fontSize: "0.78rem" }}>👤 {q.patientId?.userId?.name || "Patient"}</span>
                      <span style={{ color: "#9ca3af", fontSize: "0.78rem" }}>{new Date(q.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <select value={q.status} onChange={(e) => handleStatusChange(q._id, e.target.value)} style={styles.statusSelect}>
                        {["Open","Replied","Closed"].map(s => <option key={s}>{s}</option>)}
                      </select>
                      <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: sbg, color: sfg }}>{q.status}</span>
                    </div>
                  </div>
                  <p style={styles.qContent}>{q.content}</p>
                  {q.replies?.length > 0 && (
                    <div style={{ marginBottom: "12px" }}>
                      {q.replies.map((r, i) => (
                        <div key={i} style={styles.replyBox}>
                          <p style={{ margin: "0 0 4px", color: "#1f2937", fontSize: "0.9rem" }}>💬 {r.reply}</p>
                          <p style={{ margin: 0, color: "#9ca3af", fontSize: "0.75rem" }}>— {r.repliedByName} · {new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {q.status !== "Closed" && (
                    <div style={styles.replyForm}>
                      <input value={replyForms[q._id] || ""} onChange={(e) => setReplyForms({ ...replyForms, [q._id]: e.target.value })} style={styles.replyInput} placeholder="Type your reply..." />
                      <button onClick={() => handleReply(q._id)} style={styles.replyBtn}>Send Reply</button>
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
  page: { minHeight: "100vh", background: "#f0f9ff" },
  container: { maxWidth: "900px", margin: "0 auto", padding: "28px 20px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, margin: 0 },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  empty: { textAlign: "center", color: "#9ca3af", padding: "48px", background: "#fff", borderRadius: "12px" },
  list: { display: "flex", flexDirection: "column", gap: "14px" },
  qCard: { background: "#fff", borderRadius: "12px", padding: "18px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  qTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" },
  qContent: { color: "#374151", fontSize: "0.95rem", margin: "0 0 12px", fontWeight: 500 },
  replyBox: { background: "#f0f9ff", padding: "10px 14px", borderRadius: "8px", marginBottom: "6px" },
  statusSelect: { padding: "5px 8px", border: "1px solid #bae6fd", borderRadius: "6px", fontSize: "0.8rem", cursor: "pointer" },
  replyForm: { display: "flex", gap: "8px", borderTop: "1px solid #f0f9ff", paddingTop: "12px" },
  replyInput: { flex: 1, padding: "8px 12px", border: "1px solid #bae6fd", borderRadius: "7px", fontSize: "0.875rem" },
  replyBtn: { padding: "8px 18px", background: "#0ea5e9", color: "#fff", border: "none", borderRadius: "7px", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem", whiteSpace: "nowrap" },
};

export default ClinicQuestions;
