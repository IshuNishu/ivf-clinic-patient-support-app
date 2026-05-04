import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Auth
export const signup = (data) => api.post("/auth/signup", data);
export const login = (data) => api.post("/auth/login", data);
export const getMe = () => api.get("/auth/me");

// Patient APIs
export const getPatientDashboard = () => api.get("/patient/dashboard");
export const getPatientProfile = () => api.get("/patient/profile");
export const updatePatientProfile = (data) => api.put("/patient/profile", data);
export const getPatientAppointments = () => api.get("/patient/appointments");
export const requestAppointment = (data) => api.post("/patient/appointments/request", data);
export const getPatientMedications = () => api.get("/patient/medications");
export const updateMedicationStatus = (id, status) => api.patch(`/patient/medications/${id}/status`, { status });
export const getPatientQuestions = () => api.get("/patient/questions");
export const addPatientQuestion = (data) => api.post("/patient/questions", data);

// Clinic APIs
export const getClinicDashboard = () => api.get("/clinic/dashboard");
export const getClinicPatients = () => api.get("/clinic/patients");
export const addClinicPatient = (data) => api.post("/clinic/patients", data);
export const getPatientDetail = (id) => api.get(`/clinic/patients/${id}`);
export const updatePatientStage = (id, treatmentStage) => api.patch(`/clinic/patients/${id}/stage`, { treatmentStage });
export const assignDoctor = (id, doctorId) => api.patch(`/clinic/patients/${id}/assign-doctor`, { doctorId });
export const getDoctors = () => api.get("/clinic/doctors");
export const addDoctor = (data) => api.post("/clinic/doctors", data);
export const getClinicAppointments = () => api.get("/clinic/appointments");
export const createClinicAppointment = (data) => api.post("/clinic/appointments", data);
export const updateClinicAppointment = (id, data) => api.patch(`/clinic/appointments/${id}`, data);
export const deleteClinicAppointment = (id) => api.delete(`/clinic/appointments/${id}`);
export const assignMedication = (data) => api.post("/clinic/medications", data);
export const getClinicMedications = (patientId) => api.get(`/clinic/medications${patientId ? `?patientId=${patientId}` : ""}`);
export const updateClinicMedication = (id, data) => api.patch(`/clinic/medications/${id}`, data);
export const deleteClinicMedication = (id) => api.delete(`/clinic/medications/${id}`);
export const getClinicQuestions = () => api.get("/clinic/questions");
export const replyToQuestion = (id, reply) => api.post(`/clinic/questions/${id}/reply`, { reply });
export const updateQuestionStatus = (id, status) => api.patch(`/clinic/questions/${id}/status`, { status });

export default api;
