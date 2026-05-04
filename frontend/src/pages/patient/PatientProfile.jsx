import React, { useState, useEffect } from "react";
import PatientNavbar from "../../components/PatientNavbar";
import { getPatientProfile, updatePatientProfile } from "../../services/api";

const PatientProfile = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ age: "", emergencyContact: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getPatientProfile();
        setProfile(data.profile);
        setForm({ age: data.profile.age || "", emergencyContact: data.profile.emergencyContact || "" });
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updatePatientProfile(form);
      setMsg({ type: "success", text: "Profile updated!" });
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Update failed." });
    }
  };

  return (
    <div style={styles.page}>
      <PatientNavbar />
      <div style={styles.container}>
        <h2 style={styles.title}>My Profile</h2>
        {loading ? <p>Loading...</p> : (
          <div style={styles.card}>
            <div style={styles.userInfo}>
              <div style={styles.avatar}>{user.name?.[0] || "P"}</div>
              <div>
                <div style={styles.userName}>{user.name}</div>
                <div style={styles.userEmail}>{user.email}</div>
                <span style={styles.roleBadge}>Patient</span>
              </div>
            </div>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}><span style={styles.infoLabel}>Treatment Stage</span><span style={styles.infoValue}>{profile?.treatmentStage || "Consultation"}</span></div>
              <div style={styles.infoItem}><span style={styles.infoLabel}>Doctor</span><span style={styles.infoValue}>{profile?.doctorId?.doctorName || "Not assigned"}</span></div>
              <div style={styles.infoItem}><span style={styles.infoLabel}>Clinic</span><span style={styles.infoValue}>{profile?.clinicId?.name || "Not assigned"}</span></div>
            </div>
            {msg.text && <div style={msg.type === "success" ? styles.success : styles.error}>{msg.text}</div>}
            <form onSubmit={handleSubmit}>
              <div style={styles.row}>
                <div>
                  <label style={styles.label}>Age</label>
                  <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} min="0" style={styles.input} placeholder="28" />
                </div>
                <div>
                  <label style={styles.label}>Emergency Contact</label>
                  <input value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} style={styles.input} placeholder="Name - Phone" />
                </div>
              </div>
              <button type="submit" style={styles.btn}>Save Profile</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: "100vh", background: "#f8f5ff" },
  container: { maxWidth: "700px", margin: "0 auto", padding: "28px 20px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, marginBottom: "20px" },
  card: { background: "#fff", borderRadius: "12px", padding: "28px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
  userInfo: { display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px", paddingBottom: "20px", borderBottom: "1px solid #f0eaf8" },
  avatar: { width: "52px", height: "52px", borderRadius: "50%", background: "#7c3aed", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", fontWeight: 700 },
  userName: { fontWeight: 700, fontSize: "1.1rem", color: "#1f2937" },
  userEmail: { color: "#6b7280", fontSize: "0.875rem" },
  roleBadge: { background: "#f3e8ff", color: "#7c3aed", padding: "2px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 600 },
  infoGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "20px", background: "#f9f5ff", padding: "16px", borderRadius: "8px" },
  infoItem: { display: "flex", flexDirection: "column", gap: "4px" },
  infoLabel: { color: "#9ca3af", fontSize: "0.78rem", fontWeight: 500 },
  infoValue: { color: "#1f2937", fontSize: "0.9rem", fontWeight: 600 },
  success: { background: "#d1fae5", color: "#065f46", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" },
  label: { display: "block", marginBottom: "5px", color: "#444", fontSize: "0.85rem", fontWeight: 500 },
  input: { width: "100%", padding: "9px 11px", border: "1px solid #e0d6f5", borderRadius: "7px", fontSize: "0.875rem", boxSizing: "border-box" },
  btn: { padding: "10px 24px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 },
};

export default PatientProfile;
