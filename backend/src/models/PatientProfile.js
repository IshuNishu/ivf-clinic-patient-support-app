const mongoose = require("mongoose");

const TREATMENT_STAGES = ["Consultation","Tests","Stimulation","Egg Retrieval","Embryo Transfer","Pregnancy Test","Follow-up"];

const patientProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", default: null },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "DoctorProfile", default: null },
    age: { type: Number, min: 0 },
    treatmentStage: { type: String, enum: TREATMENT_STAGES, default: "Consultation" },
    emergencyContact: { type: String, trim: true },
    clinicNotes: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PatientProfile", patientProfileSchema);
