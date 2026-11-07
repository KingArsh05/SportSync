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
                path="teacher/create-new-provisional-user"
                element={
                  <ProtectedRoute allowedRoles={["manager", "teacher"]}>
                    <CreateNewStudent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/users"
                element={
                  <ProtectedRoute allowedRoles={["manager", "teacher", "admin"]}>
                    <AllUsers />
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
