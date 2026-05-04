const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { clinicOnly } = require("../middleware/roleMiddleware");
const {
  getClinicDashboard, getClinicPatients, addClinicPatient, getPatientDetail,
  updatePatientStage, assignDoctor, getDoctors, addDoctor,
  getClinicAppointments, createClinicAppointment, updateClinicAppointment, deleteClinicAppointment,
  assignMedication, getClinicMedications, updateClinicMedication, deleteClinicMedication,
  getClinicQuestions, replyToQuestion, updateQuestionStatus,
} = require("../controllers/clinicController");

router.get("/dashboard", protect, clinicOnly, getClinicDashboard);
router.get("/patients", protect, clinicOnly, getClinicPatients);
router.post("/patients", protect, clinicOnly, addClinicPatient);
router.get("/patients/:id", protect, clinicOnly, getPatientDetail);
router.patch("/patients/:id/stage", protect, clinicOnly, updatePatientStage);
router.patch("/patients/:id/assign-doctor", protect, clinicOnly, assignDoctor);
router.get("/doctors", protect, clinicOnly, getDoctors);
router.post("/doctors", protect, clinicOnly, addDoctor);
router.get("/appointments", protect, clinicOnly, getClinicAppointments);
router.post("/appointments", protect, clinicOnly, createClinicAppointment);
router.patch("/appointments/:id", protect, clinicOnly, updateClinicAppointment);
router.delete("/appointments/:id", protect, clinicOnly, deleteClinicAppointment);
router.post("/medications", protect, clinicOnly, assignMedication);
router.get("/medications", protect, clinicOnly, getClinicMedications);
router.patch("/medications/:id", protect, clinicOnly, updateClinicMedication);
router.delete("/medications/:id", protect, clinicOnly, deleteClinicMedication);
router.get("/questions", protect, clinicOnly, getClinicQuestions);
router.post("/questions/:id/reply", protect, clinicOnly, replyToQuestion);
router.patch("/questions/:id/status", protect, clinicOnly, updateQuestionStatus);

module.exports = router;
