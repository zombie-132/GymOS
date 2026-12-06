# GymOS

A full-stack gym management system designed to digitize daily gym operations, membership management, payments, receipts, and attendance tracking.

## Features

### Public Website
- Responsive gym website
- Membership plans
- Online enquiries
- Contact and WhatsApp integration

### Admin Dashboard
- Member management
- Membership and plan management
- Payment tracking
- Interactive receipts and PDF downloads
- Attendance management
- Biometric attendance simulator
- Enquiry management
- WhatsApp notification simulation
- Reports and analytics
- Staff management
- Role-based access control
- Gym settings and branding

### Member Portal
- Personal dashboard
- Membership details
- Attendance history
- Payment receipts
- Profile and password management

## Tech Stack

**Frontend:** React.js, Vite, Tailwind CSS, React Router, Recharts, Axios

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas, Mongoose

**Authentication:** JWT, bcrypt, HTTP-only cookies

**Tools:** Git, GitHub, ESLint, jsPDF

## Project Structure

- `website/` — Frontend application
- `backend/` — REST API and business logic
- `docs/` — Project documentation

## Local Setup

Clone the repository and install dependencies in both the backend and website directories.

Configure environment variables using the backend `.env.example` file.

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd website
npm install
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:5001

## Security

- Role-based authorization
- Password hashing
- HTTP-only authentication cookies
- API rate limiting
- Input validation
- Gym-specific data isolation
- Session invalidation on password changes

## Future Enhancements

- Physical fingerprint device integration
- Automated WhatsApp notifications
- Online payment gateway
- QR-based attendance

## Project Status

Core development completed. Currently undergoing testing and deployment preparation.

## Developer

Ayush Bansal

GitHub: https://github.com/zombie-132