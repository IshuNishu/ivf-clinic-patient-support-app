import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const ClinicNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const links = [
    { path: "/clinic/dashboard", label: "Dashboard" },
    { path: "/clinic/patients", label: "Patients" },
    { path: "/clinic/doctors", label: "Doctors" },
    { path: "/clinic/appointments", label: "Appointments" },
    { path: "/clinic/medications", label: "Medications" },
    { path: "/clinic/questions", label: "Questions" },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>🏥 IVF Clinic</div>
      <div style={styles.links}>
        {links.map((l) => (
          <Link key={l.path} to={l.path} style={{ ...styles.link, ...(location.pathname === l.path ? styles.active : {}) }}>
            {l.label}
          </Link>
        ))}
      </div>
      <div style={styles.right}>
        <span style={styles.role}>Clinic</span>
        <span style={styles.userName}>Hi, {user.name?.split(" ")[0]}</span>
        <button onClick={handleLogout} style={styles.logout}>Logout</button>
      </div>
    </nav>
  );
};

const styles = {
  nav: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: "60px", background: "#fff", borderBottom: "1px solid #e0f2fe", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", flexWrap: "wrap", gap: "8px", position: "sticky", top: 0, zIndex: 100 },
  brand: { fontWeight: 700, fontSize: "1.1rem", color: "#0ea5e9" },
  links: { display: "flex", gap: "4px", flexWrap: "wrap" },
  link: { textDecoration: "none", padding: "6px 12px", borderRadius: "6px", color: "#555", fontSize: "0.85rem", fontWeight: 500 },
  active: { background: "#e0f2fe", color: "#0ea5e9" },
  right: { display: "flex", alignItems: "center", gap: "12px" },
  role: { background: "#0ea5e9", color: "#fff", padding: "2px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: 600 },
  userName: { fontSize: "0.85rem", color: "#555", fontWeight: 500 },
  logout: { padding: "6px 14px", border: "1px solid #0ea5e9", borderRadius: "6px", background: "transparent", color: "#0ea5e9", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500 },
};

export default ClinicNavbar;
