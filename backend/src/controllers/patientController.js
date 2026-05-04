const PatientProfile = require("../models/PatientProfile");
const Appointment = require("../models/Appointment");
const Medication = require("../models/Medication");
const Question = require("../models/Question");

// GET /api/patient/dashboard
const getPatientDashboard = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ userId: req.user._id })
      .populate("clinicId", "name contactEmail contactMobile")
      .populate("doctorId", "doctorName specialization email mobile");

    if (!profile) return res.status(404).json({ success: false, message: "Patient profile not found" });

    const today = new Date().toISOString().split("T")[0];
    const nextAppointment = await Appointment.findOne({
      patientId: profile._id,
      status: { $in: ["Confirmed", "Requested"] },
      date: { $gte: today },
    }).sort({ date: 1 }).populate("doctorId", "doctorName");

    const todayMedication = await Medication.findOne({ patientId: profile._id, status: "Pending" }).sort({ time: 1 });

    const STAGES = ["Consultation","Tests","Stimulation","Egg Retrieval","Embryo Transfer","Pregnancy Test","Follow-up"];
    const stageIndex = STAGES.indexOf(profile.treatmentStage || "Consultation");
    const progress = Math.round(((stageIndex + 1) / STAGES.length) * 100);

    res.json({
      success: true,
      dashboard: {
        patient: {
          name: req.user.name,
          email: req.user.email,
          treatmentStage: profile.treatmentStage,
          stageProgress: progress,
          clinic: profile.clinicId || null,
          doctor: profile.doctorId || null,
        },
        nextAppointment: nextAppointment || null,
        todayMedication: todayMedication || null,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/patient/profile
const getPatientProfile = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ userId: req.user._id })
      .populate("clinicId", "name contactEmail")
      .populate("doctorId", "doctorName specialization");
    if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });
    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/patient/profile
const updatePatientProfile = async (req, res) => {
  try {
    const { age, emergencyContact } = req.body;
    const profile = await PatientProfile.findOneAndUpdate(
      { userId: req.user._id },
      { age, emergencyContact },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, message: "Profile updated", profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/patient/appointments
const getPatientAppointments = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });
    const appointments = await Appointment.find({ patientId: profile._id })
      .populate("doctorId", "doctorName")
      .sort({ date: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/patient/appointments/request
const requestAppointment = async (req, res) => {
  try {
    const { title, preferredDate, preferredTime, notes } = req.body;
    if (!title || !preferredDate || !preferredTime) {
      return res.status(400).json({ success: false, message: "title, preferredDate, and preferredTime are required" });
    }
    const profile = await PatientProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });

    const appointment = await Appointment.create({
      patientId: profile._id,
      clinicId: profile.clinicId,
      doctorId: profile.doctorId,
      title,
      requestedDate: preferredDate,
      date: preferredDate,
      time: preferredTime,
      status: "Requested",
      notes,
      createdByRole: "patient",
    });
    res.status(201).json({ success: true, message: "Appointment requested", appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/patient/medications
const getPatientMedications = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });
    const medications = await Medication.find({ patientId: profile._id }).sort({ time: 1 });
    res.json({ success: true, medications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/patient/medications/:id/status
const updateMedicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "Taken", "Missed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${allowed.join(", ")}` });
    }
    const profile = await PatientProfile.findOne({ userId: req.user._id });
    const med = await Medication.findOne({ _id: req.params.id, patientId: profile._id });
    if (!med) return res.status(404).json({ success: false, message: "Medication not found" });
    med.status = status;
    await med.save();
    res.json({ success: true, message: "Status updated", medication: med });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/patient/questions
const getPatientQuestions = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });
    const questions = await Question.find({ patientId: profile._id }).sort({ createdAt: -1 });
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/patient/questions
const addPatientQuestion = async (req, res) => {
  try {
    const { content, category } = req.body;
    if (!content) return res.status(400).json({ success: false, message: "Question content is required" });
    const profile = await PatientProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: "Profile not found" });
    const question = await Question.create({
      patientId: profile._id,
      clinicId: profile.clinicId,
      doctorId: profile.doctorId,
      content,
      category: category || "General",
      status: "Open",
    });
    res.status(201).json({ success: true, message: "Question added", question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getPatientDashboard, getPatientProfile, updatePatientProfile,
  getPatientAppointments, requestAppointment,
  getPatientMedications, updateMedicationStatus,
  getPatientQuestions, addPatientQuestion,
};
