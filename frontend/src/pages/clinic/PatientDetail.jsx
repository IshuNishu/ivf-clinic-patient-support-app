import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getPatientDetail } from "../../services/api";

const STATUS_COLORS = { Requested: ["#fef3c7","#92400e"], Confirmed: ["#d1fae5","#065f46"], Completed: ["#f3f4f6","#374151"], Cancelled: ["#fee2e2","#991b1b"] };
const MED_STATUS = { Pending: ["#fef3c7","#92400e"], Taken: ["#d1fae5","#065f46"], Missed: ["#fee2e2","#991b1b"] };
const Q_STATUS = { Open: ["#fef3c7","#92400e"], Replied: ["#d1fae5","#065f46"], Closed: ["#f3f4f6","#374151"] };

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("appointments");

  useEffect(() => {
    const fetch = async () => {
      try { const { data: res } = await getPatientDetail(id); setData(res.patient); }
      catch { } finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  if (loading) return <div style={styles.page}><ClinicNavbar /><div style={styles.center}>Loading...</div></div>;
  if (!data) return <div style={styles.page}><ClinicNavbar /><p style={{ padding: "40px", color: "#c0392b" }}>Patient not found.</p></div>;

  const { profile, appointments, medications, questions } = data;

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <button style={styles.backBtn} onClick={() => navigate("/clinic/patients")}>← Back to Patients</button>
        <div style={styles.profileCard}>
          <div style={styles.avatar}>{profile.userId?.name?.[0] || "P"}</div>
          <div>
            <h2 style={styles.name}>{profile.userId?.name}</h2>
            <p style={styles.sub}>{profile.userId?.email} · {profile.userId?.mobile}</p>
            <div style={styles.badges}>
              <span style={styles.stageBadge}>{profile.treatmentStage}</span>
              {profile.doctorId && <span style={styles.doctorBadge}>Dr. {profile.doctorId.doctorName}</span>}
            </div>
          </div>
        </div>
        {profile.clinicNotes && <div style={styles.notesBox}>📋 <b>Clinic Notes:</b> {profile.clinicNotes}</div>}

        <div style={styles.tabs}>
          {["appointments","medications","questions"].map(t => (
            <button key={t} style={{ ...styles.tabBtn, ...(tab === t ? styles.activeTab : {}) }} onClick={() => setTab(t)}>
              {t === "appointments" ? "📅 Appointments" : t === "medications" ? "💊 Medications" : "❓ Questions"} ({(t === "appointments" ? appointments : t === "medications" ? medications : questions).length})
            </button>
          ))}
        </div>

        {tab === "appointments" && (
          <div style={styles.tabContent}>
            {appointments.length === 0 ? <p style={styles.empty}>No appointments.</p> : appointments.map(a => {
              const [bg, fg] = STATUS_COLORS[a.status] || ["#f3f4f6","#374151"];
              return (
                <div key={a._id} style={styles.row}>
                  <div><div style={styles.rowTitle}>{a.title}</div><div style={styles.rowSub}>{a.date} at {a.time}</div></div>
                  <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: bg, color: fg }}>{a.status}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === "medications" && (
          <div style={styles.tabContent}>
            {medications.length === 0 ? <p style={styles.empty}>No medications.</p> : medications.map(m => {
              const [bg, fg] = MED_STATUS[m.status] || ["#f3f4f6","#374151"];
              return (
                <div key={m._id} style={styles.row}>
                  <div><div style={styles.rowTitle}>{m.medicineName}</div><div style={styles.rowSub}>{m.dosage} · {m.time}</div></div>
                  <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: bg, color: fg }}>{m.status}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === "questions" && (
          <div style={styles.tabContent}>
            {questions.length === 0 ? <p style={styles.empty}>No questions.</p> : questions.map(q => {
              const [bg, fg] = Q_STATUS[q.status] || ["#f3f4f6","#374151"];
              return (
                <div key={q._id} style={{ ...styles.row, flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                    <span style={styles.rowTitle}>{q.content}</span>
                    <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: bg, color: fg, whiteSpace: "nowrap" }}>{q.status}</span>
                  </div>
                  {q.replies?.length > 0 && q.replies.map((r, i) => (
                    <div key={i} style={{ background: "#f0f9ff", padding: "8px 12px", borderRadius: "8px", fontSize: "0.85rem", color: "#374151", width: "100%" }}>
                      💬 <b>{r.repliedByName}:</b> {r.reply}
                    </div>
                  ))}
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
  center: { display: "flex", justifyContent: "center", alignItems: "center", height: "60vh", color: "#0ea5e9" },
  container: { maxWidth: "900px", margin: "0 auto", padding: "28px 20px" },
  backBtn: { background: "none", border: "none", color: "#0ea5e9", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem", marginBottom: "20px", padding: 0 },
  profileCard: { display: "flex", alignItems: "center", gap: "20px", background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "16px" },
  avatar: { width: "60px", height: "60px", borderRadius: "50%", background: "#0ea5e9", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.6rem", fontWeight: 700, flexShrink: 0 },
  name: { margin: "0 0 4px", color: "#1f2937", fontSize: "1.3rem", fontWeight: 700 },
  sub: { margin: "0 0 10px", color: "#6b7280", fontSize: "0.875rem" },
  badges: { display: "flex", gap: "8px", flexWrap: "wrap" },
  stageBadge: { background: "#e0f2fe", color: "#0369a1", padding: "3px 12px", borderRadius: "20px", fontSize: "0.8rem", fontWeight: 600 },
  doctorBadge: { background: "#d1fae5", color: "#065f46", padding: "3px 12px", borderRadius: "20px", fontSize: "0.8rem", fontWeight: 600 },
  notesBox: { background: "#fef3c7", padding: "12px 16px", borderRadius: "8px", fontSize: "0.875rem", color: "#92400e", marginBottom: "20px" },
  tabs: { display: "flex", gap: "8px", marginBottom: "16px", borderBottom: "2px solid #e0f2fe", paddingBottom: "8px" },
  tabBtn: { padding: "8px 16px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem", background: "#f3f4f6", color: "#6b7280" },
  activeTab: { background: "#0ea5e9", color: "#fff" },
  tabContent: { display: "flex", flexDirection: "column", gap: "10px" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", padding: "14px 18px", borderRadius: "10px", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" },
  rowTitle: { fontWeight: 600, color: "#1f2937", fontSize: "0.95rem" },
  rowSub: { color: "#6b7280", fontSize: "0.82rem", marginTop: "2px" },
  empty: { textAlign: "center", color: "#9ca3af", padding: "32px", background: "#fff", borderRadius: "10px" },
};

export default PatientDetail;
