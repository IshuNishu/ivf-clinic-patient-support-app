// Only allow clinic/doctor roles
const clinicOnly = (req, res, next) => {
  const clinicRoles = ["doctor", "clinic_admin", "clinic_staff"];
  if (!clinicRoles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Access denied. Clinic/Doctor role required." });
  }
  next();
};

// Only allow patient role
const patientOnly = (req, res, next) => {
  if (req.user.role !== "patient") {
    return res.status(403).json({ success: false, message: "Access denied. Patient role required." });
  }
  next();
};

module.exports = { clinicOnly, patientOnly };
