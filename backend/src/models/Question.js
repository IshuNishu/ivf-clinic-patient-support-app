const mongoose = require("mongoose");

const replySchema = new mongoose.Schema(
  {
    repliedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    repliedByName: { type: String },
    reply: { type: String, required: true },
  },
  { timestamps: true }
);

const questionSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "PatientProfile", required: true },
    clinicId: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic" },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "DoctorProfile" },
    content: { type: String, required: true, trim: true },
    category: { type: String, enum: ["General","Medicine","Appointment","Treatment"], default: "General" },
    status: { type: String, enum: ["Open","Replied","Closed"], default: "Open" },
    replies: [replySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
