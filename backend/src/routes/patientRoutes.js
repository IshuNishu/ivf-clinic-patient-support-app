const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { patientOnly } = require("../middleware/roleMiddleware");
const {
  getPatientDashboard, getPatientProfile, updatePatientProfile,
  getPatientAppointments, requestAppointment,
  getPatientMedications, updateMedicationStatus,
  getPatientQuestions, addPatientQuestion,
} = require("../controllers/patientController");

router.get("/dashboard", protect, patientOnly, getPatientDashboard);
router.get("/profile", protect, patientOnly, getPatientProfile);
router.put("/profile", protect, patientOnly, updatePatientProfile);
router.get("/appointments", protect, patientOnly, getPatientAppointments);
router.post("/appointments/request", protect, patientOnly, requestAppointment);
router.get("/medications", protect, patientOnly, getPatientMedications);
router.patch("/medications/:id/status", protect, patientOnly, updateMedicationStatus);
router.get("/questions", protect, patientOnly, getPatientQuestions);
router.post("/questions", protect, patientOnly, addPatientQuestion);

module.exports = router;
