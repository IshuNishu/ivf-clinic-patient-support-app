require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("./db");

// Import models
const User = require("../models/User");
const Clinic = require("../models/Clinic");
const DoctorProfile = require("../models/DoctorProfile");
const PatientProfile = require("../models/PatientProfile");
const Appointment = require("../models/Appointment");
const Medication = require("../models/Medication");
const Question = require("../models/Question");

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Clinic.deleteMany({});
  await DoctorProfile.deleteMany({});
  await PatientProfile.deleteMany({});
  await Appointment.deleteMany({});
  await Medication.deleteMany({});
  await Question.deleteMany({});

  console.log("Cleared existing data...");

  const salt = await bcrypt.genSalt(10);

  // Create clinic user
  const clinicUser = await User.create({
    name: "Hope Fertility Clinic",
    email: "clinic@ivf.com",
    mobile: "9000000001",
    passwordHash: await bcrypt.hash("clinic123", salt),
    role: "doctor",
  });

  // Create clinic
  const clinic = await Clinic.create({
    name: "Hope Fertility Clinic",
    userId: clinicUser._id,
    contactEmail: "clinic@ivf.com",
    contactMobile: "9000000001",
  });

  // Update clinic user with clinicId
  clinicUser.clinicId = clinic._id;
  await clinicUser.save();

  // Create doctor
  const doctor = await DoctorProfile.create({
    clinicId: clinic._id,
    doctorName: "Dr. Priya Sharma",
    specialization: "Reproductive Endocrinologist",
    email: "priya@ivf.com",
    mobile: "9000000002",
    status: "Active",
  });

  // Create patient user
  const patientUser = await User.create({
    name: "Demo Patient",
    email: "patient@ivf.com",
    mobile: "9876543210",
    passwordHash: await bcrypt.hash("patient123", salt),
    role: "patient",
  });

  // Create patient profile
  const patientProfile = await PatientProfile.create({
    userId: patientUser._id,
    clinicId: clinic._id,
    doctorId: doctor._id,
    age: 28,
    treatmentStage: "Stimulation",
    emergencyContact: "Rahul - 9999999999",
  });

  // Create appointment
  await Appointment.create({
    patientId: patientProfile._id,
    clinicId: clinic._id,
    doctorId: doctor._id,
    title: "Follicle Scan",
    date: "2026-05-15",
    time: "11:30",
    status: "Confirmed",
    notes: "Carry previous reports",
    createdByRole: "doctor",
  });

  // Create medication
  await Medication.create({
    patientId: patientProfile._id,
    clinicId: clinic._id,
    doctorId: doctor._id,
    medicineName: "Demo Medicine A",
    dosage: "1 tablet",
    time: "09:00",
    instructions: "Take after breakfast",
    status: "Pending",
  });

  // Create question
  await Question.create({
    patientId: patientProfile._id,
    clinicId: clinic._id,
    content: "What should I eat during the stimulation phase?",
    category: "Treatment",
    status: "Open",
  });

  console.log("✅ Demo data seeded successfully!");
  console.log("---");
  console.log("Patient login  → email: patient@ivf.com  | password: patient123");
  console.log("Clinic login   → email: clinic@ivf.com   | password: clinic123");
  console.log("---");
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
