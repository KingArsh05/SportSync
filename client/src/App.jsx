import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./components/Register/RegisterPage";
import LoginPage from "./components/Login/loginPage";
import LandingPage from "./components/LandingPage/LandingPage";
import ScrollToTop from "./components/LandingPage/ScrollToTop";

// Portal Components
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { AppToastContainer } from "./common/AppToast";

import ProtectedRoute from "./context/ProtectedRoute";
import PortalLayout from "./components/Portal/PortalLayout";
import PortalHome from "./components/Portal/PortalHome";

import AthleteProfile from "./components/Portal/Features/AthleteProfile/AthleteProfile";
import CreateNewStudent from "./components/Portal/Features/UserManagement/CreatingProvisionalUser/CreateNewStudent";
import AllUsers from "./components/Portal/Features/UserManagement/AllUsers/AllUsers";
import CreateEvent from "./components/Portal/Features/EventManagement/CreateEvent";
import OTPManagement from "./components/Portal/Features/OTPManagement/OTPManagement";
import DisplayingEvents from "./components/Portal/Features/EventManagement/DisplayingEvents";
import QRScannerPage from "./components/Portal/Features/EventManagement/QRScannerPage";
import Certificates from "./components/Portal/Features/Certificates/Certificates";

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

            {/* Protected Portal Routes using PortalLayout */}
            <Route
              path="/portal"
              element={
                <ProtectedRoute>
                  <PortalLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PortalHome />} />
              <Route path="*" element={<PortalHome />} />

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
              <Route
                path="create-new-provisional-user"
                element={
                  <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                    <CreateNewStudent />
                  </ProtectedRoute>
                }
              />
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
              <Route
                path="event/create"
                element={
                  <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                    <CreateEvent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="otp-monitor"
                element={
                  <ProtectedRoute allowedRoles={["manager"]}>
                    <OTPManagement />
                  </ProtectedRoute>
                }
              />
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
              <Route
                path="certificates"
                element={
                  <ProtectedRoute
                    allowedRoles={["manager", "admin", "student"]}
                  >
                    <Certificates />
                  </ProtectedRoute>
                }
              />
            </Route>
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
