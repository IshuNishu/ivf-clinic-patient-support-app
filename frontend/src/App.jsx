import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute, PatientRoute, ClinicRoute } from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Patient pages
import PatientDashboard from "./pages/patient/PatientDashboard";
import PatientProfile from "./pages/patient/PatientProfile";
import PatientAppointments from "./pages/patient/PatientAppointments";
import PatientMedications from "./pages/patient/PatientMedications";
import PatientQuestions from "./pages/patient/PatientQuestions";
import PatientResources from "./pages/patient/PatientResources";

// Clinic pages
import ClinicDashboard from "./pages/clinic/ClinicDashboard";
import ClinicPatients from "./pages/clinic/ClinicPatients";
import PatientDetail from "./pages/clinic/PatientDetail";
import ClinicDoctors from "./pages/clinic/ClinicDoctors";
import ClinicAppointments from "./pages/clinic/ClinicAppointments";
import ClinicMedications from "./pages/clinic/ClinicMedications";
import ClinicQuestions from "./pages/clinic/ClinicQuestions";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Patient routes */}
        <Route path="/patient/dashboard" element={<PatientRoute><PatientDashboard /></PatientRoute>} />
        <Route path="/patient/profile" element={<PatientRoute><PatientProfile /></PatientRoute>} />
        <Route path="/patient/appointments" element={<PatientRoute><PatientAppointments /></PatientRoute>} />
        <Route path="/patient/medications" element={<PatientRoute><PatientMedications /></PatientRoute>} />
        <Route path="/patient/questions" element={<PatientRoute><PatientQuestions /></PatientRoute>} />
        <Route path="/patient/resources" element={<PatientRoute><PatientResources /></PatientRoute>} />

        {/* Clinic routes */}
        <Route path="/clinic/dashboard" element={<ClinicRoute><ClinicDashboard /></ClinicRoute>} />
        <Route path="/clinic/patients" element={<ClinicRoute><ClinicPatients /></ClinicRoute>} />
        <Route path="/clinic/patients/:id" element={<ClinicRoute><PatientDetail /></ClinicRoute>} />
        <Route path="/clinic/doctors" element={<ClinicRoute><ClinicDoctors /></ClinicRoute>} />
        <Route path="/clinic/appointments" element={<ClinicRoute><ClinicAppointments /></ClinicRoute>} />
        <Route path="/clinic/medications" element={<ClinicRoute><ClinicMedications /></ClinicRoute>} />
        <Route path="/clinic/questions" element={<ClinicRoute><ClinicQuestions /></ClinicRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
