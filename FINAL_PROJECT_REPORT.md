# Final Project Report – Project 4: Student Management System

## 1. Project Introduction
The **Student Management System** is Project 4 of the Decodelabs Industrial Training Kit. It is a full-stack web application built to demonstrate complete frontend-backend integration, RESTful API design, asynchronous JavaScript programming, and cloud database persistence using **MongoDB Atlas**.

## 2. Problem Statement
Educational institutions and training programs need a reliable, centralized system to manage student enrollments, track active/inactive status, and view course distribution metrics without relying on error-prone spreadsheets or static mock data.

## 3. Objectives
- Integrate a React.js (Vite) frontend with a Node.js + Express.js REST API using the native Fetch API.
- Persist all CRUD operations in MongoDB Atlas using Mongoose.
- Implement defensive programming (input validation, ObjectId validation, centralized error handling, `response.ok` checks).
- Demonstrate asynchronous patterns (`async/await`, `Promise.all`, `AbortController`, loading skeletons).

## 4. Technology Stack
- **Frontend**: React.js (Vite), Tailwind CSS v4, React Router, Lucide React, React Hot Toast
- **Backend**: Node.js, Express.js, Mongoose, CORS, `dotenv`
- **Database**: MongoDB Atlas (`student_management`)
- **Testing**: `node:test`, Supertest, `mongodb-memory-server`

## 5. System Architecture
The application follows a **3-tier Input → Process → Output** architecture:
1. **Presentation Layer (React)**: Captures user input, manages loading/error states, and communicates with the backend via `apiRequest()` in `frontend/src/services/api.js`.
2. **Application Layer (Express.js)**: Validates payloads (`studentValidator.js`), routes requests (`studentRoutes.js`), executes Mongoose operations (`studentController.js`), and normalizes errors (`errorHandler.js`).
3. **Data Layer (MongoDB Atlas)**: Stores student documents in the `students` collection with schema validation, unique email indexing, and automatic timestamps.

## 6. Frontend Implementation
- Reusable components: `Sidebar`, `Navbar`, `StatCard`, `StudentTable`, `StudentForm`, `Loading`, `ErrorMessage`, `ConfirmDialog`.
- Custom hook `useStudents` for paginated search and status filtering.
- Parallel dashboard data loading using `Promise.all()`.

## 7. Backend Implementation
- Modular structure (`config/`, `models/`, `controllers/`, `routes/`, `validators/`, `middleware/`, `tests/`).
- Graceful shutdown handling on `SIGINT` and `SIGTERM`.
- CORS restricted to `FRONTEND_URL`.

## 8. MongoDB Integration
- Connected via `MONGODB_URI` in `backend/config/db.js` with `dns.setServers(['8.8.8.8', '1.1.1.1'])` for reliable SRV resolution on Windows.
- `Student` Mongoose model with `firstName`, `lastName`, `email` (unique), `phone`, `course`, `enrollmentDate`, `status` (`Active`/`Inactive`), and `timestamps: true`.

## 9. REST API Documentation
Endpoints implemented: `GET /api/health`, `GET /api/dashboard/stats`, `GET /api/students`, `GET /api/students/:id`, `POST /api/students`, `PUT /api/students/:id`, `PATCH /api/students/:id`, and `DELETE /api/students/:id`.

## 10. Testing Methodology
- **Automated Integration Tests**: Node.js test runner + Supertest + `mongodb-memory-server` testing all CRUD operations, duplicate email (`409`), invalid ObjectId (`400`), missing record (`404`), search/pagination, and dashboard aggregations.
- **Live End-to-End Verification**: Executed against the running Express server connected to MongoDB Atlas.

## 11. Test Results
- **Backend Automated Suite**: `11/11` tests passing.
- **Live Atlas E2E CRUD**: Verified `POST`, `GET` (search & pagination), `PUT`, `GET /api/dashboard/stats`, and `DELETE`.
- **Frontend Production Build**: `vite build` succeeded cleanly.

## 12. Challenges and Solutions
- **`querySrv ECONNREFUSED` on Windows**: Local DNS refused SRV lookups for `mongodb+srv://`. Resolved by setting `dns.setServers(['8.8.8.8', '1.1.1.1'])` in `backend/config/db.js`.

## 13. Conclusion
Project 4 successfully demonstrates a production-quality, full-stack Student Management System with real MongoDB Atlas persistence, clean UI/UX, defensive error handling, and automated test coverage.

## 14. Future Enhancements
- Role-based authentication (JWT) for admin users.
- CSV/PDF export for student rosters.
- Bulk student import and attendance tracking.

## 15. Application Screenshots

### Dashboard Overview (Live MongoDB Atlas Metrics)
![Dashboard Overview](screenshots/04-dashboard-overview.png)

### All Students – Student Added & Toast Notification
![All Students with Toast Notification](screenshots/06-all-students-added-toast.png)

### All Students – Initial Record View
![All Students Initial View](screenshots/03-all-students-single.png)

### MongoDB Atlas Data Explorer (Persisted Records)
![MongoDB Atlas Two Records](screenshots/05-mongodb-atlas-two-records.png)

### MongoDB Atlas Data Explorer (Single Record)
![MongoDB Atlas Single Record](screenshots/02-mongodb-atlas-single-record.png)

### Backend API Server (`localhost:5000`)
![Backend API Root](screenshots/01-backend-api-root.png)
