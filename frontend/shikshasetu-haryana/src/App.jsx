import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import CollegeDashboard from "./pages/CollegeDashboard/CollegeDashboard";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import Home from "./pages/Home/Home";
import Schemes from "./pages/Schemes/Schemes";
import Colleges from "./pages/Colleges/Colleges";
import CollegeProfile from "./pages/Colleges/CollegeProfile";
import {
  getDefaultDashboardPath,
  getStoredUser,
  isAuthenticated,
} from "./utils/auth";

const ProtectedRoute = ({ children, allowedRoles }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles || allowedRoles.length === 0) {
    return children;
  }

  const user = getStoredUser();
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultDashboardPath()} replace />;
  }

  return children;
};

const AppRoutes = () => {
  const location = useLocation();
  const showAuthNavbar =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password";

  const rootRedirect = isAuthenticated() ? getDefaultDashboardPath() : "/login";

  return (
    <div className="app-container">
      {showAuthNavbar ? <Navbar /> : null}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/colleges" element={<Colleges />} />
          <Route path="/colleges/:id" element={<CollegeProfile />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student", "authority"]}>
                <CollegeDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to={rootRedirect} replace />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
