import { BrowserRouter, Routes, Route } from "react-router-dom";

import RegisterPage from "./components/Register/RegisterPage";
import LoginPage from "./components/Login/loginPage";
import LandingPage from "./components/LandingPage/LandingPage";
import ScrollToTop from "./components/LandingPage/ScrollToTop";

// Context Providers
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { AppToastContainer } from "./common/AppToast";

// Portal Components
import ProtectedRoute from "./context/ProtectedRoute";
import PortalLayout from "./components/Portal/PortalLayout";
import PortalHome from "./components/Portal/PortalHome";

// Portal Features
import AthleteProfile from "./components/Portal/Features/AthleteProfile/AthleteProfile";
import CreateNewStudent from "./components/Portal/Features/UserManagement/CreatingProvisionalUser/CreateNewStudent";
import AllUsers from "./components/Portal/Features/UserManagement/AllUsers/AllUsers";
import CreateEvent from "./components/Portal/Features/EventManagement/CreateEvent";
import OTPManagement from "./components/Portal/Features/OTPManagement/OTPManagement";
import DisplayingEvents from "./components/Portal/Features/EventManagement/DisplayingEvents";
import QRScannerPage from "./components/Portal/Features/EventManagement/QRScannerPage";
import Certificates from "./components/Portal/Features/Certificates/Certificates";
import AnalyticsPage from "./components/Portal/Features/Analytics/AnalyticsPage";
import ExportDataPage from "./components/Portal/Features/ExportData/ExportDataPage";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ScrollToTop />
          <AppToastContainer />

          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Centralized Authentication Boundary */}
            <Route element={<ProtectedRoute />}>
              {/* Portal Layout */}
              <Route path="/portal" element={<PortalLayout />}>
                <Route index element={<PortalHome />} />

                {/* Athlete Profile */}
                <Route
                  path="user/athlete-onboarding"
                  element={
                    <ProtectedRoute
                      allowedRoles={["manager", "admin", "student"]}
                    >
                      <AthleteProfile />
                    </ProtectedRoute>
                  }
                />

                {/* Provisional User Management */}
                <Route
                  path="create-new-provisional-user"
                  element={
                    <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                      <CreateNewStudent />
                    </ProtectedRoute>
                  }
                />

                {/* User Management */}
                <Route
                  path="users"
                  element={
                    <ProtectedRoute
                      allowedRoles={["manager", "teacher", "admin"]}
                    >
                      <AllUsers />
                    </ProtectedRoute>
                  }
                />

                {/* Event Creation */}
                <Route
                  path="event/create"
                  element={
                    <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                      <CreateEvent />
                    </ProtectedRoute>
                  }
                />

                {/* OTP Management */}
                <Route
                  path="otp-monitor"
                  element={
                    <ProtectedRoute allowedRoles={["manager"]}>
                      <OTPManagement />
                    </ProtectedRoute>
                  }
                />

                {/* Sports Events */}
                <Route
                  path="events"
                  element={
                    <ProtectedRoute
                      allowedRoles={["manager", "teacher", "admin", "student"]}
                    >
                      <DisplayingEvents />
                    </ProtectedRoute>
                  }
                />

                {/* QR Scanner */}
                <Route
                  path="scanner"
                  element={
                    <ProtectedRoute
                      allowedRoles={["manager", "teacher", "admin", "student"]}
                    >
                      <QRScannerPage />
                    </ProtectedRoute>
                  }
                />

                {/* Certificates */}
                <Route
                  path="certificates"
                  element={
                    <ProtectedRoute
                      allowedRoles={["manager", "teacher", "admin", "student"]}
                    >
                      <Certificates />
                    </ProtectedRoute>
                  }
                />

                {/* Analytics Dashboard */}
                <Route
                  path="analytics"
                  element={
                    <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                      <AnalyticsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Export Data Studio */}
                <Route
                  path="data-export"
                  element={
                    <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                      <ExportDataPage />
                    </ProtectedRoute>
                  }
                />

                {/* Portal Fallback Route */}
                <Route path="*" element={<PortalHome />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
