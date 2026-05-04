const mongoose = require("mongoose");

const clinicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    address: { type: String, trim: true },
    contactEmail: { type: String, trim: true },
    contactMobile: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Clinic", clinicSchema);
