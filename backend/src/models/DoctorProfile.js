const mongoose = require("mongoose");

const doctorProfileSchema = new mongoose.Schema(
  {
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    doctorName: { type: String, required: true, trim: true },
    specialization: { type: String, trim: true },
    email: { type: String, trim: true },
    mobile: { type: String, trim: true },
    availabilityNote: { type: String, trim: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DoctorProfile", doctorProfileSchema);
