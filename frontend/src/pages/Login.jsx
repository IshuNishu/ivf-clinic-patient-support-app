import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await login(form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      const clinicRoles = ["doctor", "clinic_admin", "clinic_staff"];
      if (clinicRoles.includes(data.user.role)) {
        navigate("/clinic/dashboard");
      } else {
        navigate("/patient/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🌸</div>
        <h1 style={styles.title}>IVF Clinic + Patient Support</h1>
        <p style={styles.subtitle}>Sign in to your account</p>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Email Address</label>
          <input name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" style={styles.input} required />
          <label style={styles.label}>Password</label>
          <input name="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter password" style={styles.input} required />
          <button type="submit" style={styles.btn} disabled={loading}>{loading ? "Signing in..." : "Sign In"}</button>
        </form>
        <p style={styles.footer}>Don't have an account? <Link to="/signup" style={styles.link}>Sign up</Link></p>
        <div style={styles.demoBox}>
          <strong>Demo credentials:</strong><br />
          🌸 Patient → patient@ivf.com / patient123<br />
          🏥 Clinic → clinic@ivf.com / clinic123
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f0ff" },
  card: { background: "#fff", borderRadius: "16px", padding: "40px 36px", width: "100%", maxWidth: "420px", boxShadow: "0 8px 32px rgba(124,58,237,0.1)" },
  logo: { textAlign: "center", fontSize: "2.5rem", marginBottom: "8px" },
  title: { textAlign: "center", color: "#7c3aed", margin: "0 0 4px", fontSize: "1.3rem", fontWeight: 700 },
  subtitle: { textAlign: "center", color: "#888", margin: "0 0 24px", fontSize: "0.9rem" },
  label: { display: "block", marginBottom: "6px", color: "#444", fontSize: "0.875rem", fontWeight: 500, marginTop: "14px" },
  input: { width: "100%", padding: "10px 12px", border: "1px solid #e0d6f5", borderRadius: "8px", fontSize: "0.9rem", marginBottom: "4px", boxSizing: "border-box" },
  btn: { width: "100%", padding: "12px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: 600, cursor: "pointer", marginTop: "16px" },
  error: { background: "#fff0f0", color: "#c0392b", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.875rem" },
  footer: { textAlign: "center", marginTop: "20px", color: "#666", fontSize: "0.875rem" },
  link: { color: "#7c3aed", fontWeight: 600 },
  demoBox: { marginTop: "16px", background: "#f3e8ff", padding: "12px 14px", borderRadius: "8px", fontSize: "0.8rem", color: "#5b21b6", lineHeight: "1.8" },
};

export default Login;
