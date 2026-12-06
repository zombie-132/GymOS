import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import planRoutes from "./routes/planRoutes.js";
import membershipRoutes from "./routes/membershipRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import receiptRoutes from "./routes/receiptRoutes.js";
import publicReceiptRoutes from "./routes/publicReceiptRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import publicEnquiryRoutes from "./routes/publicEnquiryRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import memberPortalRoutes from "./routes/memberPortalRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import publicGymRoutes from "./routes/publicGymRoutes.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: [
          "'self'",
          "data:",
          "blob:",
          "https:",
        ],
        frameSrc: [
          "'self'",
          "https://maps.google.com",
          "https://www.google.com",
          "https://maps.google.co.in",
          "https://www.google.co.in",
        ],
      },
    },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: {
    success: false,
    message: "Too many requests. Try again later.",
  },
});

app.use("/api", limiter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    service: "GymOS API",
    timestamp: new Date().toISOString(),
  });
});
// Authentication routes
app.use("/api/auth", authRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// Member routes
app.use("/api/members", memberRoutes);

// Plan routes
app.use("/api/plans", planRoutes);

// Membership routes
app.use("/api/memberships", membershipRoutes);

// Payment routes
app.use("/api/payments", paymentRoutes);

// Receipt routes
app.use("/api/receipts", receiptRoutes);

// Public receipt routes
app.use("/api/public/receipts", publicReceiptRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Attendance routes
app.use("/api/attendance", attendanceRoutes);

app.use("/api/enquiries", enquiryRoutes);

app.use("/api/public/enquiries", publicEnquiryRoutes);

app.use("/api/reports", reportRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/member-portal", memberPortalRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/public/gym", publicGymRoutes);

if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(
    __dirname,
    "../website/dist"
  );

  app.use(express.static(frontendPath));

  app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
    res.sendFile(
      path.join(frontendPath, "index.html")
    );
  });
}

// Invalid routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Start server
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`GymOS Backend running on port ${PORT}`);
  });
};

startServer();