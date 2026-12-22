# Student Management System – Frontend & Backend Integration

**Decodelabs Industrial Training Kit – Project 4**

A full-stack Student Management System built with **React (Vite)**, **Node.js**, **Express.js**, and **MongoDB Atlas (Mongoose)**, demonstrating end-to-end REST API integration, asynchronous programming (`async/await`, `Promise.all`, `AbortController`), defensive programming, and responsive SaaS UI design.

---

## Features

- **Dashboard Overview**: Real-time total, active, and inactive student counts, top courses breakdown, and recently added students fetched in parallel via `Promise.all()`.
- **Full CRUD Operations**: Create, view, edit (`PUT`), toggle status (`PATCH`), and delete (`DELETE`) student records persisted in MongoDB Atlas.
- **Search, Filter & Pagination**: Server-side search across name, email, and course, status filtering, and paginated results.
- **Defensive Programming**: Client-side and server-side validation, Mongoose schema validation, ObjectId validation, centralized Express error handling, and `response.ok` checks in Fetch API.
- **Responsive SaaS UI**: Sidebar navigation, loading skeletons, empty states, error retry banners, confirmation modals, and toast notifications.

---

## Technology Stack

- **Frontend**: React.js (Vite), Tailwind CSS v4, React Router, Lucide React, React Hot Toast, Native Fetch API
- **Backend**: Node.js, Express.js, Mongoose, CORS, `dotenv`
- **Database**: MongoDB Atlas (`student_management` database, `students` collection)
- **Testing**: Node.js built-in test runner (`node:test`), Supertest, `mongodb-memory-server`

---

## MongoDB Schema (`backend/models/Student.js`)

| Field | Type | Constraints |
| :--- | :--- | :--- |
| `firstName` | `String` | Required, trimmed, 2–100 chars |
| `lastName` | `String` | Required, trimmed, 2–100 chars |
| `email` | `String` | Required, unique, lowercase, trimmed |
| `phone` | `String` | Optional, trimmed |
| `course` | `String` | Required, trimmed, 2–150 chars |
| `enrollmentDate` | `Date` | Default `Date.now` |
| `status` | `String` | Enum `['Active', 'Inactive']`, default `'Active'` |
| `createdAt` / `updatedAt` | `Date` | Managed automatically via `timestamps: true` |

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and add your MongoDB Atlas connection string:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
The API server connects to MongoDB Atlas and starts on `http://localhost:5000`.

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
The React app starts on `http://localhost:5173`.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check API and MongoDB connectivity |
| `GET` | `/api/dashboard/stats` | Get total/active/inactive counts, recent students, and course stats |
| `GET` | `/api/students` | List students (`?page=1&limit=10&search=&status=`) |
| `GET` | `/api/students/:id` | Get a single student by MongoDB ObjectId |
| `POST` | `/api/students` | Create a new student |
| `PUT` | `/api/students/:id` | Full update of a student record |
| `PATCH` | `/api/students/:id` | Partial update (e.g., toggle `status`) |
| `DELETE` | `/api/students/:id` | Delete a student record |

### Sample `POST /api/students` Request
```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "email": "aarav.sharma@example.com",
  "phone": "+91 98765 43210",
  "course": "Full Stack Web Development",
  "enrollmentDate": "2026-01-15",
  "status": "Active"
}
```

### Sample `201 Created` Response
```json
{
  "success": true,
  "message": "Student created successfully.",
  "data": {
    "id": "6b2a7924e7d337fe17417050",
    "firstName": "Aarav",
    "lastName": "Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "+91 98765 43210",
    "course": "Full Stack Web Development",
    "enrollmentDate": "2026-01-15T00:00:00.000Z",
    "status": "Active",
    "createdAt": "2026-12-22T13:20:00.000Z",
    "updatedAt": "2026-12-22T13:20:00.000Z"
  }
}
```

---

## Testing

Run the backend API test suite (Node.js test runner + Supertest + `mongodb-memory-server`):
```bash
cd backend
npm test
```
- **Latest Result**: `11/11` tests passing.

Build the frontend to verify production bundling:
```bash
cd frontend
npm run build
```

---

## Screenshots

### Dashboard Overview
![Dashboard Overview](screenshots/04-dashboard-overview.png)

### All Students
![All Students](screenshots/06-all-students-added-toast.png)

### MongoDB Atlas Data Explorer
![MongoDB Atlas](screenshots/05-mongodb-atlas-two-records.png)
