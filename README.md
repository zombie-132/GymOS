# GymOS

A full-stack gym management system designed to digitize daily gym operations, membership management, payments, receipts, and attendance tracking.

## Live Deployment

| Portal | Access |
|---|---|
| Public Website | [Visit Website](https://gymos-rkpr.onrender.com/) |
| Owner Dashboard | [Owner Login](https://gymos-rkpr.onrender.com/admin/login) |
| Staff Portal | [Staff Login](https://gymos-rkpr.onrender.com/admin/login) |
| Member Portal | [Member Login](https://gymos-rkpr.onrender.com/member/login) |
| Backend API | [Health Check](https://gymos-rkpr.onrender.com/api/health) |

## Project Resources

- [GitHub Repository](https://github.com/zombie-132/GymOS)
- [Render Dashboard](https://dashboard.render.com/)
- [MongoDB Atlas](https://cloud.mongodb.com/)

## Features

### Public Website

- Responsive gym website
- Gym branding and facilities
- Membership plans
- Online enquiries
- Contact and WhatsApp sharing

### Admin Dashboard

- Member registration and management
- Protected member deletion
- Member activation and deactivation
- Membership and plan management
- Payment tracking
- Interactive digital receipts
- Public receipt sharing
- PDF receipt downloads
- Attendance management
- Biometric attendance simulator
- Enquiry management
- WhatsApp notification simulation
- Reports and analytics
- CSV report export
- Staff management
- Role-based access control
- Gym settings and dynamic branding
- Password management

### Member Portal

- Personal dashboard
- Membership details
- Membership validity tracking
- Attendance history
- Payment receipts
- PDF receipt downloads
- Profile management
- Password management

## User Roles

| Role | Responsibility |
|---|---|
| Super Admin | System-level administration |
| Owner | Gym operations and management |
| Receptionist | Member registration and daily operations |
| Trainer | Attendance management |
| Member | Personal membership and receipt access |

## Tech Stack

**Frontend:** React.js, Vite, Tailwind CSS, React Router, Recharts, Axios, Lucide React

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas, Mongoose

**Authentication:** JWT, bcrypt, HTTP-only cookies

**Tools:** Git, GitHub, ESLint, jsPDF

**Deployment:** Render

## Project Structure

```text
GymOS/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── utils/
│   └── server.js
├── website/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── docs/
├── .gitignore
└── README.md
```

## Application Workflow

1. Register a new gym member.
2. Assign a membership plan.
3. Record the membership payment.
4. Generate a digital receipt.
5. Share the receipt or download its PDF.
6. Track member attendance.
7. Enable access to the member portal.
8. Monitor gym performance through reports.

## Local Setup

### Clone Repository

```bash
git clone https://github.com/zombie-132/GymOS.git
cd GymOS
```

Repository access is required because this project is private.

### Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure the required environment variables.

```bash
npm run dev
```

### Frontend

Open a separate terminal.

```bash
cd website
npm install
```

Create a `.env` file containing:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the development server:

```bash
npm run dev
```

### Local Access

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5001 |
| Admin Login | http://localhost:5173/admin/login |
| Member Login | http://localhost:5173/member/login |

## Code Quality

```bash
cd website
npm run lint
npm run build
```

## Security

- Role-based authentication and authorization
- Password hashing using bcrypt
- HTTP-only authentication cookies
- API rate limiting
- Request origin verification
- Input validation
- Gym-specific data isolation
- Session invalidation on password changes
- Protected member deletion
- Environment-based secret management

## Deployment

GymOS is deployed on Render as a single-domain full-stack application.

The Express backend serves the production React build, allowing the frontend and backend to operate under the same domain.

MongoDB Atlas is used for cloud database storage.

## Project Status

| Component | Status |
|---|---|
| Frontend | Deployed |
| Backend | Deployed |
| Database | Connected |
| Admin Dashboard | Implemented |
| Member Portal | Implemented |
| Digital Receipts | Implemented |
| Attendance Management | Implemented |
| Biometric Integration | Simulation Mode |
| WhatsApp Automation | Simulation Mode |
| Client Demonstration | Pending |

The current version is an MVP intended for demonstration and client feedback. Additional security, reliability, and concurrency improvements are required before commercial production use.

## Future Enhancements

- Physical fingerprint device integration
- Automated WhatsApp receipts
- Membership expiry reminders
- Online payment gateway
- QR-based attendance
- Custom domain
- Automated database backups
- Mobile application

## Developer

**Ayush Bansal**

Information Technology Engineering Student

GitHub: [zombie-132](https://github.com/zombie-132)

## License

Private repository. Unauthorized distribution or commercial use is not permitted.
