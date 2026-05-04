import React from "react";
import PatientNavbar from "../../components/PatientNavbar";

const RESOURCES = [
  { icon: "📋", title: "Before Your Appointment", color: "#7c3aed", items: ["Carry all previous test reports and prescriptions","Write down questions you want to ask your doctor","Note any new symptoms or side effects","Confirm appointment time and clinic location","Arrange transportation in advance"] },
  { icon: "💊", title: "Medication Reminder Tips", color: "#10b981", items: ["Set daily alarms for each medication","Store medicines as directed — some need refrigeration","Do not skip doses without consulting your doctor","Note down if you missed a dose and inform your doctor","Keep a weekly tracker to stay consistent"] },
  { icon: "❓", title: "Questions to Ask Your Doctor", color: "#0ea5e9", items: ["What is my current treatment stage and what comes next?","Are there any dietary restrictions I should follow?","What side effects should I watch out for?","How will I know if the treatment is progressing well?","What should I do if I feel unwell between appointments?"] },
  { icon: "🧘", title: "Self-Care During Treatment", color: "#f59e0b", items: ["Get adequate rest — aim for 7-8 hours of sleep","Stay hydrated and eat balanced meals","Gentle walking or yoga is generally safe","Share your feelings with a trusted person","Avoid stress — consider journaling or meditation"] },
  { icon: "📞", title: "When to Contact Your Clinic", color: "#ef4444", items: ["Severe abdominal pain or bloating","Unusual bleeding or discharge","High fever or chills","Breathing difficulty or chest pain","Any medication-related concerns or allergies"] },
];

const PatientResources = () => (
  <div style={styles.page}>
    <PatientNavbar />
    <div style={styles.container}>
      <h2 style={styles.title}>Health Resources</h2>
      <p style={styles.disclaimer}>⚠️ <b>Disclaimer:</b> This app is for demo/assignment purposes only. It does not provide medical advice. Always consult your doctor for health decisions.</p>
      <div style={styles.grid}>
        {RESOURCES.map((r) => (
          <div key={r.title} style={{ ...styles.card, borderTop: `4px solid ${r.color}` }}>
            <div style={styles.cardHeader}>
              <span style={{ fontSize: "1.5rem" }}>{r.icon}</span>
              <h3 style={{ ...styles.cardTitle, color: r.color }}>{r.title}</h3>
            </div>
            <ul style={styles.list}>
              {r.items.map((item, i) => <li key={i} style={styles.item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const styles = {
  page: { minHeight: "100vh", background: "#f8f5ff" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "28px 20px" },
  title: { color: "#1f2937", fontSize: "1.5rem", fontWeight: 700, marginBottom: "12px" },
  disclaimer: { background: "#fff3cd", color: "#856404", padding: "12px 16px", borderRadius: "8px", fontSize: "0.875rem", marginBottom: "24px", lineHeight: "1.5" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" },
  card: { background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" },
  cardHeader: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" },
  cardTitle: { margin: 0, fontSize: "0.95rem", fontWeight: 700 },
  list: { margin: 0, paddingLeft: "18px" },
  item: { color: "#374151", fontSize: "0.875rem", marginBottom: "7px", lineHeight: "1.5" },
};

export default PatientResources;
