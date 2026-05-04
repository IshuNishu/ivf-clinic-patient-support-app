import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PatientNavbar from "../../components/PatientNavbar";
import { getPatientDashboard } from "../../services/api";

const STAGES = ["Consultation","Tests","Stimulation","Egg Retrieval","Embryo Transfer","Pregnancy Test","Follow-up"];

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await getPatientDashboard();
        setData(res.dashboard);
      } catch (err) {
        setError("Failed to load dashboard.");
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div style={styles.page}><PatientNavbar /><div style={styles.center}>Loading...</div></div>;

  return (
    <div style={styles.page}>
      <PatientNavbar />
      <div style={styles.container}>
        <div style={styles.welcome}>
          <h2 style={styles.welcomeTitle}>Welcome back, {data?.patient?.name?.split(" ")[0]} 👋</h2>
          <p style={styles.welcomeSub}>Here's your treatment overview for today.</p>
        </div>
        {error && <div style={styles.error}>{error}</div>}
        <div style={styles.grid}>
          <div style={{ ...styles.card, borderTop: "4px solid #7c3aed" }}>
            <h3 style={{ ...styles.cardTitle, color: "#7c3aed" }}>👤 Patient Summary</h3>
            <p style={styles.ct}><b>Stage:</b> {data?.patient?.treatmentStage || "Consultation"}</p>
            <p style={styles.ct}><b>Doctor:</b> {data?.patient?.doctor?.doctorName || "Not assigned"}</p>
            <p style={styles.ct}><b>Clinic:</b> {data?.patient?.clinic?.name || "Not assigned"}</p>
          </div>
          <div style={{ ...styles.card, borderTop: "4px solid #0ea5e9" }}>
            <h3 style={{ ...styles.cardTitle, color: "#0ea5e9" }}>📅 Next Appointment</h3>
            {data?.nextAppointment ? (
              <>
                <p style={styles.ct}><b>{data.nextAppointment.title}</b></p>
                <p style={styles.ct}>{data.nextAppointment.date} at {data.nextAppointment.time}</p>
                <span style={{ ...styles.badge, background: "#e0f2fe", color: "#0369a1" }}>{data.nextAppointment.status}</span>
              </>
            ) : <p style={styles.empty}>No upcoming appointments.<br /><span style={styles.addLink} onClick={() => navigate("/patient/appointments")}>+ Request one</span></p>}
          </div>
          <div style={{ ...styles.card, borderTop: "4px solid #10b981" }}>
            <h3 style={{ ...styles.cardTitle, color: "#10b981" }}>💊 Today's Medication</h3>
            {data?.todayMedication ? (
              <>
                <p style={styles.ct}><b>{data.todayMedication.medicineName}</b></p>
                <p style={styles.ct}>{data.todayMedication.dosage} · {data.todayMedication.time}</p>
                <span style={{ ...styles.badge, background: "#d1fae5", color: "#065f46" }}>{data.todayMedication.status}</span>
              </>
            ) : <p style={styles.empty}>No pending medications.</p>}
          </div>
          <div style={{ ...styles.card, borderTop: "4px solid #f59e0b" }}>
            <h3 style={{ ...styles.cardTitle, color: "#f59e0b" }}>📈 Treatment Progress</h3>
            <p style={styles.ct}><b>Stage:</b> {data?.patient?.treatmentStage}</p>
            <div style={styles.progressBar}><div style={{ ...styles.progressFill, width: `${data?.patient?.stageProgress || 14}%` }} /></div>
            <p style={{ color: "#6b7280", fontSize: "0.8rem", margin: "4px 0 10px" }}>{data?.patient?.stageProgress || 14}% complete</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {STAGES.map((s) => (
                <span key={s} style={{ padding: "3px 9px", borderRadius: "12px", fontSize: "0.72rem", background: s === data?.patient?.treatmentStage ? "#fef3c7" : "#f3f4f6", color: s === data?.patient?.treatmentStage ? "#92400e" : "#6b7280", fontWeight: s === data?.patient?.treatmentStage ? 700 : 400 }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
        <div style={styles.quickNav}>
          <h3 style={{ margin: "0 0 16px", color: "#374151", fontSize: "1rem", fontWeight: 600 }}>Quick Access</h3>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {[["👤","Profile","/patient/profile","#7c3aed"],["📅","Appointments","/patient/appointments","#0ea5e9"],["💊","Medications","/patient/medications","#10b981"],["❓","Questions","/patient/questions","#f59e0b"],["📚","Resources","/patient/resources","#ef4444"]].map(([icon,label,path,color]) => (
              <button key={path} onClick={() => navigate(path)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", padding: "14px 20px", border: `2px solid ${color}`, borderRadius: "12px", background: "#fff", cursor: "pointer", minWidth: "80px" }}>
                <span style={{ fontSize: "1.5rem" }}>{icon}</span>
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color }}>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: "100vh", background: "#f8f5ff" },
  center: { display: "flex", justifyContent: "center", alignItems: "center", height: "60vh", color: "#7c3aed" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "28px 20px" },
  welcome: { marginBottom: "24px" },
  welcomeTitle: { margin: "0 0 6px", color: "#1f2937", fontSize: "1.6rem", fontWeight: 700 },
  welcomeSub: { margin: 0, color: "#6b7280", fontSize: "0.95rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "12px", borderRadius: "8px", marginBottom: "20px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px", marginBottom: "28px" },
  card: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
  cardTitle: { margin: "0 0 12px", fontSize: "1rem", fontWeight: 600 },
  ct: { margin: "4px 0", color: "#374151", fontSize: "0.9rem" },
  badge: { display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600 },
  empty: { color: "#9ca3af", fontSize: "0.875rem", lineHeight: "1.8" },
  addLink: { color: "#7c3aed", cursor: "pointer", fontWeight: 600 },
  progressBar: { height: "8px", background: "#e5e7eb", borderRadius: "4px", margin: "10px 0 4px" },
  progressFill: { height: "100%", background: "#f59e0b", borderRadius: "4px" },
  quickNav: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
};

export default PatientDashboard;
