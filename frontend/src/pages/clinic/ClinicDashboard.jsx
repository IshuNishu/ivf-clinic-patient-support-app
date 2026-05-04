import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ClinicNavbar from "../../components/ClinicNavbar";
import { getClinicDashboard } from "../../services/api";

const ClinicDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try { const { data: res } = await getClinicDashboard(); setData(res.dashboard); }
      catch (err) { setError("Failed to load clinic dashboard."); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div style={styles.page}><ClinicNavbar /><div style={styles.center}>Loading...</div></div>;

  const stats = data?.stats || {};

  return (
    <div style={styles.page}>
      <ClinicNavbar />
      <div style={styles.container}>
        <div style={styles.welcome}>
          <h2 style={styles.welcomeTitle}>🏥 {data?.clinic?.name || "Clinic Dashboard"}</h2>
          <p style={styles.welcomeSub}>Here's your clinic overview for today.</p>
        </div>
        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.statsGrid}>
          {[
            { label: "Total Patients", value: stats.totalPatients || 0, icon: "👥", color: "#7c3aed", path: "/clinic/patients" },
            { label: "Upcoming Appointments", value: stats.upcomingAppointments || 0, icon: "📅", color: "#0ea5e9", path: "/clinic/appointments" },
            { label: "Open Questions", value: stats.pendingQuestions || 0, icon: "❓", color: "#f59e0b", path: "/clinic/questions" },
            { label: "Medications Pending", value: stats.medicationsDueToday || 0, icon: "💊", color: "#10b981", path: "/clinic/medications" },
          ].map((s) => (
            <div key={s.label} style={{ ...styles.statCard, borderTop: `4px solid ${s.color}`, cursor: "pointer" }} onClick={() => navigate(s.path)}>
              <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{s.icon}</div>
              <div style={{ fontSize: "2rem", fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ color: "#6b7280", fontSize: "0.875rem", marginTop: "4px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={styles.recentSection}>
          <h3 style={styles.sectionTitle}>Recent Appointments</h3>
          {data?.recentAppointments?.length > 0 ? (
            <div style={styles.list}>
              {data.recentAppointments.map((a) => (
                <div key={a._id} style={styles.apptRow}>
                  <div>
                    <div style={{ fontWeight: 600, color: "#1f2937" }}>{a.title}</div>
                    <div style={{ color: "#6b7280", fontSize: "0.85rem" }}>{a.date} at {a.time} · {a.doctorId?.doctorName || "No doctor"}</div>
                  </div>
                  <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600, background: a.status === "Confirmed" ? "#d1fae5" : "#fef3c7", color: a.status === "Confirmed" ? "#065f46" : "#92400e" }}>{a.status}</span>
                </div>
              ))}
            </div>
          ) : <p style={{ color: "#9ca3af" }}>No recent appointments.</p>}
        </div>

        <div style={styles.quickNav}>
          <h3 style={styles.sectionTitle}>Quick Access</h3>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {[["👥","Patients","/clinic/patients","#7c3aed"],["👨‍⚕️","Doctors","/clinic/doctors","#0ea5e9"],["📅","Appointments","/clinic/appointments","#10b981"],["💊","Medications","/clinic/medications","#f59e0b"],["❓","Questions","/clinic/questions","#ef4444"]].map(([icon,label,path,color]) => (
              <button key={path} onClick={() => navigate(path)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", padding: "14px 20px", border: `2px solid ${color}`, borderRadius: "12px", background: "#fff", cursor: "pointer", minWidth: "90px" }}>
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
  page: { minHeight: "100vh", background: "#f0f9ff" },
  center: { display: "flex", justifyContent: "center", alignItems: "center", height: "60vh", color: "#0ea5e9" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "28px 20px" },
  welcome: { marginBottom: "24px" },
  welcomeTitle: { margin: "0 0 6px", color: "#1f2937", fontSize: "1.6rem", fontWeight: 700 },
  welcomeSub: { margin: 0, color: "#6b7280", fontSize: "0.95rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "12px", borderRadius: "8px", marginBottom: "20px" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "28px" },
  statCard: { background: "#fff", borderRadius: "12px", padding: "24px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", textAlign: "center" },
  recentSection: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "20px" },
  sectionTitle: { margin: "0 0 16px", color: "#1f2937", fontSize: "1rem", fontWeight: 600 },
  list: { display: "flex", flexDirection: "column", gap: "10px" },
  apptRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#f8fafc", borderRadius: "8px" },
  quickNav: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
};

export default ClinicDashboard;
