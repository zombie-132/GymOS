import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Public Website Components

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Facilities from "./components/Facilities";
import Membership from "./components/Membership";
import Gallery from "./components/Gallery";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import EnquirySection from "./components/EnquirySection";

// Authentication

import { AuthProvider } from "./context/AuthContext";
import { GymProvider } from "./context/GymContext";
import ProtectedRoute from "./components/admin/ProtectedRoute";

// Admin Panel

import AdminLayout from "./layouts/AdminLayout";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import Members from "./pages/admin/Members";
import Plans from "./pages/admin/Plans";
import Memberships from "./pages/admin/Memberships";
import Payments from "./pages/admin/Payments";
import Receipts from "./pages/admin/Receipts";
import Notifications from "./pages/admin/Notifications";
import Attendance from "./pages/admin/Attendance";
import Enquiries from "./pages/admin/Enquiries";
import Reports from "./pages/admin/Reports";
import Staff from "./pages/admin/Staff";
import Settings from "./pages/admin/Settings";


// Public Receipt

import PublicReceipt from "./pages/PublicReceipt";

// Member Portal

import MemberLogin from "./pages/member/MemberLogin";
import MemberDashboard from "./pages/member/MemberDashboard";
import MemberAttendance from "./pages/member/MemberAttendance";
import MemberReceipts from "./pages/member/MemberReceipts";
import MemberProfile from "./pages/member/MemberProfile";

import MemberLayout from "./components/member/MemberLayout";
import MemberProtectedRoute from "./components/member/MemberProtectedRoute";
import ChangePassword from "./components/ChangePassword";

// Public Website

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Facilities />
      <Membership />
      <Gallery />
      <EnquirySection />
      <Contact />
      <Footer />
    </>
  );
}



function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <GymProvider>
          <Routes>

          {/* Public Website */}

          <Route path="/" element={<Home />} />

          <Route
            path="/receipt/:token"
            element={<PublicReceipt />}
          />

          {/* Admin Login */}

          <Route
            path="/admin/login"
            element={<Login />}
          />

          {/* Admin Panel */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >

            <Route
              index
              element={<Navigate to="dashboard" replace />}
            />

            <Route
              path="dashboard"
              element={<Dashboard />}
            />

            <Route
              path="members"
              element={<Members />}
            />

            <Route
              path="plans"
              element={<Plans />}
            />

            <Route
              path="memberships"
              element={<Memberships />}
            />

            <Route
              path="payments"
              element={<Payments />}
            />

            <Route
              path="receipts"
              element={<Receipts />}
            />

            <Route
              path="notifications"
              element={<Notifications />}
            />

            <Route
              path="attendance"
              element={<Attendance />}
            />

            <Route
              path="enquiries"
              element={<Enquiries />}
            />

            <Route
              path="reports"
              element={<Reports />}
            />

            <Route
              path="staff"
              element={<Staff />}
            />

            <Route path="settings" element={<Settings />} />
            <Route
              path="change-password"
              element={<ChangePassword />}
                 />


          </Route>

          {/* Member Login */}

          <Route
            path="/member/login"
            element={<MemberLogin />}
          />

          {/* Member Portal */}

          <Route
            path="/member"
            element={<MemberProtectedRoute />}
          >

            <Route element={<MemberLayout />}>

              <Route
                index
                element={<Navigate to="dashboard" replace />}
              />

              <Route
                path="dashboard"
                element={<MemberDashboard />}
              />

              <Route
                path="attendance"
                element={<MemberAttendance />}
              />

              <Route
                path="receipts"
                element={<MemberReceipts />}
              />

              <Route
                path="profile"
                element={<MemberProfile />}
              />

            </Route>
            <Route
               path="change-password"
               element={<ChangePassword />}
                   />

          </Route>

          {/* 404 Page */}

          <Route
            path="*"
            element={
              <div className="min-h-screen flex items-center
              justify-center bg-neutral-950 text-white">

                <h1 className="text-3xl font-bold">
                  404 — Page Not Found
                </h1>

              </div>
            }
          />

                  </Routes>
        </GymProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;