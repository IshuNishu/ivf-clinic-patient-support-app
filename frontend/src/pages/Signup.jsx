import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../services/api";

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", mobile: "", password: "", role: "patient", clinicName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    setLoading(true);
    try {
      const { data } = await signup(form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      const clinicRoles = ["doctor", "clinic_admin"];
      navigate(clinicRoles.includes(data.user.role) ? "/clinic/dashboard" : "/patient/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🌸</div>
        <h1 style={styles.title}>Create Account</h1>
        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>I am a</label>
        <div style={styles.roleRow}>
          {[["patient", "🌸 Patient"], ["doctor", "🏥 Clinic/Doctor"]].map(([val, label]) => (
            <button key={val} type="button" onClick={() => setForm({ ...form, role: val })}
              style={{ ...styles.roleBtn, background: form.role === val ? (val === "patient" ? "#7c3aed" : "#0ea5e9") : "#f3f4f6", color: form.role === val ? "#fff" : "#555" }}>
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {form.role === "doctor" && (
            <>
              <label style={styles.label}>Clinic Name</label>
              <input value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} placeholder="Hope Fertility Clinic" style={styles.input} />
            </>
          )}
          {[
            { key: "name", label: form.role === "doctor" ? "Your Name (Doctor)" : "Full Name", type: "text", placeholder: "Demo User" },
            { key: "email", label: "Email", type: "email", placeholder: "you@example.com" },
            { key: "mobile", label: "Mobile", type: "tel", placeholder: "9876543210" },
            { key: "password", label: "Password (min 6)", type: "password", placeholder: "Enter password" },
          ].map((f) => (
            <div key={f.key}>
              <label style={styles.label}>{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} style={styles.input} required />
            </div>
          ))}
          <button type="submit" style={{ ...styles.btn, background: form.role === "doctor" ? "#0ea5e9" : "#7c3aed" }} disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p style={styles.footer}>Already have an account? <Link to="/login" style={styles.link}>Sign in</Link></p>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f0ff" },
  card: { background: "#fff", borderRadius: "16px", padding: "36px", width: "100%", maxWidth: "440px", boxShadow: "0 8px 32px rgba(124,58,237,0.1)" },
  logo: { textAlign: "center", fontSize: "2rem", marginBottom: "8px" },
  title: { textAlign: "center", color: "#7c3aed", margin: "0 0 20px", fontSize: "1.4rem", fontWeight: 700 },
  roleRow: { display: "flex", gap: "10px", marginBottom: "16px" },
  roleBtn: { flex: 1, padding: "10px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" },
  label: { display: "block", marginBottom: "5px", color: "#444", fontSize: "0.85rem", fontWeight: 500, marginTop: "12px" },
  input: { width: "100%", padding: "10px 12px", border: "1px solid #e0d6f5", borderRadius: "8px", fontSize: "0.9rem", marginBottom: "4px", boxSizing: "border-box" },
  btn: { width: "100%", padding: "12px", color: "#fff", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: 600, cursor: "pointer", marginTop: "16px" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  footer: { textAlign: "center", marginTop: "16px", color: "#666", fontSize: "0.875rem" },
  link: { color: "#7c3aed", fontWeight: 600 },
};

export default Signup;
