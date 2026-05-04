const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "PatientProfile", required: true },
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", default: null },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "DoctorProfile" },
    title: { type: String, required: true, trim: true },
    requestedDate: { type: String },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ["Requested","Confirmed","Rescheduled","Completed","Cancelled"], default: "Requested" },
    notes: { type: String, trim: true },
    createdByRole: { type: String, enum: ["patient","doctor","clinic_admin","clinic_staff"], default: "patient" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
