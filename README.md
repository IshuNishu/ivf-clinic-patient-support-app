# 🌸 IVF Clinic + Patient Support Web App

A full-stack web application for managing IVF clinic operations and patient support. Built as a Full-Stack Development Intern practical assessment for Quantae Technology.

> ⚠️ **Disclaimer:** This app uses dummy data only and is built strictly for assessment purposes. It does not provide real medical advice.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcryptjs |
| Styling | Inline CSS (React) |

---

## 👥 Two User Roles

| Role | Login | Access |
|---|---|---|
| **Patient** 🌸 | patient@ivf.com / patient123 | Dashboard, Profile, Appointments, Medications, Questions, Resources |
| **Clinic/Doctor** 🏥 | clinic@ivf.com / clinic123 | Dashboard, Patients, Doctors, Appointments, Medications, Questions |

---

## 📁 Folder Structure

```
ivf-clinic-app/
├── backend/
│   ├── src/
│   │   ├── config/         # db.js, seed.js
│   │   ├── controllers/    # authController, patientController, clinicController
│   │   ├── middleware/     # authMiddleware, roleMiddleware, errorMiddleware
│   │   ├── models/         # User, Clinic, DoctorProfile, PatientProfile, Appointment, Medication, Question
│   │   ├── routes/         # authRoutes, patientRoutes, clinicRoutes
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # PatientNavbar, ClinicNavbar, ProtectedRoute
│   │   ├── pages/
│   │   │   ├── patient/    # Dashboard, Profile, Appointments, Medications, Questions, Resources
│   │   │   └── clinic/     # Dashboard, Patients, PatientDetail, Doctors, Appointments, Medications, Questions
│   │   ├── services/api.js # All Axios API calls
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
├── postman_collection.json
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)
- npm

### 1. Clone & Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm start
```

### 3. Seed Demo Data (optional but recommended)
```bash
cd backend
npm run seed
```
This creates a demo clinic and patient with sample data so you can test all features immediately.

---

## 🔑 Environment Variables
```env
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/ivf_clinic_db
JWT_SECRET=your_secret_key
NODE_ENV=development
```

---

## 📡 API Routes Summary

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register (patient or clinic) |
| POST | /api/auth/login | Login → returns JWT |
| GET | /api/auth/me | Get current user |

### Patient (JWT required, patient role)
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/patient/dashboard | Dashboard summary |
| GET/PUT | /api/patient/profile | Get/update profile |
| GET | /api/patient/appointments | List appointments |
| POST | /api/patient/appointments/request | Request appointment |
| GET | /api/patient/medications | List medications |
| PATCH | /api/patient/medications/:id/status | Mark taken/missed |
| GET | /api/patient/questions | List questions |
| POST | /api/patient/questions | Ask question |

### Clinic (JWT required, doctor/clinic role)
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/clinic/dashboard | Clinic dashboard |
| GET/POST | /api/clinic/patients | List/add patients |
| GET | /api/clinic/patients/:id | Patient detail |
| PATCH | /api/clinic/patients/:id/stage | Update stage |
| PATCH | /api/clinic/patients/:id/assign-doctor | Assign doctor |
| GET/POST | /api/clinic/doctors | List/add doctors |
| GET/POST | /api/clinic/appointments | List/create appointments |
| PATCH/DELETE | /api/clinic/appointments/:id | Update/delete |
| POST | /api/clinic/medications | Assign medication |
| GET/PATCH/DELETE | /api/clinic/medications/:id | Manage medications |
| GET | /api/clinic/questions | List patient questions |
| POST | /api/clinic/questions/:id/reply | Reply to question |
| PATCH | /api/clinic/questions/:id/status | Update status |

---

## ✅ Features Implemented
- Role-based auth (Patient / Clinic)
- JWT protected routes + role middleware
- Patient: dashboard, profile, appointment requests, medication tracking, Q&A with doctor replies, resources
- Clinic: full patient management, doctor management, appointment CRUD, medication assignment, question replies
- Seed script for instant demo data
- Input validation + proper HTTP status codes
- CORS enabled, .env config

---

*Built by Nisha Kumari Singh | Quantae Technology Internship Assessment*
