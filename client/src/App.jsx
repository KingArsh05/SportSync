import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./components/Register/RegisterPage";
import LoginPage from "./components/Login/loginPage";
import LandingPage from "./components/LandingPage/LandingPage";
import ScrollToTop from "./components/LandingPage/ScrollToTop";

// Portal Components
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

import ProtectedRoute from "./context/ProtectedRoute";
import MainPortal from "./components/Portal/MainPortal";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ScrollToTop />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Portal Route */}
            <Route
              path="/portal/*"
              element={
                <ProtectedRoute>
                  <MainPortal />
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
