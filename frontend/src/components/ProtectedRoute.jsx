import React from "react";
import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
};

export const PatientRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (!token) return <Navigate to="/login" replace />;
  if (user.role !== "patient") return <Navigate to="/clinic/dashboard" replace />;
  return children;
};

export const ClinicRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const clinicRoles = ["doctor", "clinic_admin", "clinic_staff"];
  if (!token) return <Navigate to="/login" replace />;
  if (!clinicRoles.includes(user.role)) return <Navigate to="/patient/dashboard" replace />;
  return children;
};
