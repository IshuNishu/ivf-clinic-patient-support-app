const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "PatientProfile", required: true },
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "DoctorProfile" },
    medicineName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    time: { type: String, required: true },
    instructions: { type: String, trim: true },
    startDate: { type: String },
    endDate: { type: String },
    status: { type: String, enum: ["Pending","Taken","Missed"], default: "Pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Medication", medicationSchema);
