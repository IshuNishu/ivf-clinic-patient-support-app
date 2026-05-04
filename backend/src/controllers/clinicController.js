const User = require("../models/User");
const Clinic = require("../models/Clinic");
const DoctorProfile = require("../models/DoctorProfile");
const PatientProfile = require("../models/PatientProfile");
const Appointment = require("../models/Appointment");
const Medication = require("../models/Medication");
const Question = require("../models/Question");

const getClinicId = async (req) => {
  const user = await User.findById(req.user._id);
  return user.clinicId;
};

// GET /api/clinic/dashboard
const getClinicDashboard = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    if (!clinicId) return res.status(400).json({ success: false, message: "No clinic associated with this account" });

    const totalPatients = await PatientProfile.countDocuments({ clinicId });
    const today = new Date().toISOString().split("T")[0];
    const upcomingAppointments = await Appointment.countDocuments({
      clinicId, status: { $in: ["Confirmed", "Requested"] }, date: { $gte: today },
    });
    const pendingQuestions = await Question.countDocuments({ clinicId, status: "Open" });
    const medicationsDueToday = await Medication.countDocuments({ clinicId, status: "Pending" });

    const recentAppointments = await Appointment.find({ clinicId })
      .sort({ createdAt: -1 }).limit(5)
      .populate("patientId", "userId")
      .populate("doctorId", "doctorName");

    res.json({
      success: true,
      dashboard: {
        clinic: await Clinic.findById(clinicId),
        stats: { totalPatients, upcomingAppointments, pendingQuestions, medicationsDueToday },
        recentAppointments,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/clinic/patients
const getClinicPatients = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const patients = await PatientProfile.find({ clinicId })
      .populate("userId", "name email mobile")
      .populate("doctorId", "doctorName specialization");
    res.json({ success: true, patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/clinic/patients — link existing patient by email
const addClinicPatient = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { email, doctorId, treatmentStage, clinicNotes } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Patient email is required" });

    const patientUser = await User.findOne({ email, role: "patient" });
    if (!patientUser) return res.status(404).json({ success: false, message: "Patient not found with this email" });

    const profile = await PatientProfile.findOneAndUpdate(
      { userId: patientUser._id },
      { clinicId, doctorId: doctorId || null, treatmentStage: treatmentStage || "Consultation", clinicNotes },
      { new: true, upsert: true }
    );
    res.status(201).json({ success: true, message: "Patient linked to clinic", profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/clinic/patients/:id
const getPatientDetail = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const profile = await PatientProfile.findOne({ _id: req.params.id, clinicId })
      .populate("userId", "name email mobile")
      .populate("doctorId", "doctorName specialization");
    if (!profile) return res.status(404).json({ success: false, message: "Patient not found" });

    const appointments = await Appointment.find({ patientId: profile._id }).populate("doctorId", "doctorName").sort({ date: 1 });
    const medications = await Medication.find({ patientId: profile._id }).sort({ time: 1 });
    const questions = await Question.find({ patientId: profile._id }).sort({ createdAt: -1 });

    res.json({ success: true, patient: { profile, appointments, medications, questions } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/clinic/patients/:id/stage
const updatePatientStage = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { treatmentStage } = req.body;
    const STAGES = ["Consultation","Tests","Stimulation","Egg Retrieval","Embryo Transfer","Pregnancy Test","Follow-up"];
    if (!STAGES.includes(treatmentStage)) {
      return res.status(400).json({ success: false, message: "Invalid treatment stage" });
    }
    const profile = await PatientProfile.findOneAndUpdate(
      { _id: req.params.id, clinicId },
      { treatmentStage },
      { new: true }
    );
    if (!profile) return res.status(404).json({ success: false, message: "Patient not found" });
    res.json({ success: true, message: "Treatment stage updated", profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/clinic/patients/:id/assign-doctor
const assignDoctor = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { doctorId } = req.body;
    const profile = await PatientProfile.findOneAndUpdate(
      { _id: req.params.id, clinicId },
      { doctorId },
      { new: true }
    );
    if (!profile) return res.status(404).json({ success: false, message: "Patient not found" });
    res.json({ success: true, message: "Doctor assigned", profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/clinic/doctors
const getDoctors = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const doctors = await DoctorProfile.find({ clinicId });
    res.json({ success: true, doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/clinic/doctors
const addDoctor = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { doctorName, specialization, email, mobile, availabilityNote } = req.body;
    if (!doctorName) return res.status(400).json({ success: false, message: "Doctor name is required" });
    const doctor = await DoctorProfile.create({ clinicId, doctorName, specialization, email, mobile, availabilityNote });
    res.status(201).json({ success: true, message: "Doctor added", doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/clinic/appointments
const getClinicAppointments = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const appointments = await Appointment.find({ clinicId })
      .populate("patientId")
      .populate("doctorId", "doctorName")
      .sort({ date: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/clinic/appointments
const createClinicAppointment = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { patientId, doctorId, title, date, time, status, notes } = req.body;
    if (!patientId || !title || !date || !time) {
      return res.status(400).json({ success: false, message: "patientId, title, date, and time are required" });
    }
    const appointment = await Appointment.create({
      patientId, clinicId, doctorId, title, date, time,
      status: status || "Confirmed", notes, createdByRole: req.user.role,
    });
    res.status(201).json({ success: true, message: "Appointment created", appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/clinic/appointments/:id
const updateClinicAppointment = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { status, date, time, notes } = req.body;
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, clinicId },
      { ...(status && { status }), ...(date && { date }), ...(time && { time }), ...(notes && { notes }) },
      { new: true, runValidators: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    res.json({ success: true, message: "Appointment updated", appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/clinic/appointments/:id
const deleteClinicAppointment = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const appointment = await Appointment.findOneAndDelete({ _id: req.params.id, clinicId });
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    res.json({ success: true, message: "Appointment deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/clinic/medications
const assignMedication = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { patientId, doctorId, medicineName, dosage, time, instructions, startDate, endDate } = req.body;
    if (!patientId || !medicineName || !dosage || !time) {
      return res.status(400).json({ success: false, message: "patientId, medicineName, dosage, and time are required" });
    }
    const medication = await Medication.create({
      patientId, clinicId, doctorId, medicineName, dosage, time, instructions, startDate, endDate, status: "Pending",
    });
    res.status(201).json({ success: true, message: "Medication assigned", medication });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/clinic/medications
const getClinicMedications = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const filter = { clinicId };
    if (req.query.patientId) filter.patientId = req.query.patientId;
    const medications = await Medication.find(filter).populate("patientId").sort({ time: 1 });
    res.json({ success: true, medications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/clinic/medications/:id
const updateClinicMedication = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const med = await Medication.findOneAndUpdate(
      { _id: req.params.id, clinicId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!med) return res.status(404).json({ success: false, message: "Medication not found" });
    res.json({ success: true, message: "Medication updated", medication: med });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/clinic/medications/:id
const deleteClinicMedication = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const med = await Medication.findOneAndDelete({ _id: req.params.id, clinicId });
    if (!med) return res.status(404).json({ success: false, message: "Medication not found" });
    res.json({ success: true, message: "Medication deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/clinic/questions
const getClinicQuestions = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const questions = await Question.find({ clinicId }).populate("patientId").sort({ createdAt: -1 });
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/clinic/questions/:id/reply
const replyToQuestion = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { reply } = req.body;
    if (!reply) return res.status(400).json({ success: false, message: "Reply content is required" });
    const question = await Question.findOne({ _id: req.params.id, clinicId });
    if (!question) return res.status(404).json({ success: false, message: "Question not found" });
    question.replies.push({ repliedByUserId: req.user._id, repliedByName: req.user.name, reply });
    question.status = "Replied";
    await question.save();
    res.json({ success: true, message: "Reply added", question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/clinic/questions/:id/status
const updateQuestionStatus = async (req, res) => {
  try {
    const clinicId = await getClinicId(req);
    const { status } = req.body;
    const allowed = ["Open", "Replied", "Closed"];
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: "Invalid status" });
    const question = await Question.findOneAndUpdate({ _id: req.params.id, clinicId }, { status }, { new: true });
    if (!question) return res.status(404).json({ success: false, message: "Question not found" });
    res.json({ success: true, message: "Status updated", question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getClinicDashboard, getClinicPatients, addClinicPatient, getPatientDetail,
  updatePatientStage, assignDoctor, getDoctors, addDoctor,
  getClinicAppointments, createClinicAppointment, updateClinicAppointment, deleteClinicAppointment,
  assignMedication, getClinicMedications, updateClinicMedication, deleteClinicMedication,
  getClinicQuestions, replyToQuestion, updateQuestionStatus,
};
