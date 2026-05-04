import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const PatientNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const links = [
    { path: "/patient/dashboard", label: "Dashboard" },
    { path: "/patient/profile", label: "Profile" },
    { path: "/patient/appointments", label: "Appointments" },
    { path: "/patient/medications", label: "Medications" },
    { path: "/patient/questions", label: "Questions" },
    { path: "/patient/resources", label: "Resources" },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>🌸 IVF Patient</div>
      <div style={styles.links}>
        {links.map((l) => (
          <Link key={l.path} to={l.path} style={{ ...styles.link, ...(location.pathname === l.path ? styles.active : {}) }}>
            {l.label}
          </Link>
        ))}
      </div>
      <div style={styles.right}>
        <span style={styles.userName}>Hi, {user.name?.split(" ")[0]}</span>
        <button onClick={handleLogout} style={styles.logout}>Logout</button>
      </div>
    </nav>
  );
};

const styles = {
  nav: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: "60px", background: "#fff", borderBottom: "1px solid #e8e0f0", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", flexWrap: "wrap", gap: "8px", position: "sticky", top: 0, zIndex: 100 },
  brand: { fontWeight: 700, fontSize: "1.1rem", color: "#7c3aed" },
  links: { display: "flex", gap: "4px", flexWrap: "wrap" },
  link: { textDecoration: "none", padding: "6px 12px", borderRadius: "6px", color: "#555", fontSize: "0.85rem", fontWeight: 500 },
  active: { background: "#f3e8ff", color: "#7c3aed" },
  right: { display: "flex", alignItems: "center", gap: "12px" },
  userName: { fontSize: "0.85rem", color: "#555", fontWeight: 500 },
  logout: { padding: "6px 14px", border: "1px solid #7c3aed", borderRadius: "6px", background: "transparent", color: "#7c3aed", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500 },
};

export default PatientNavbar;
