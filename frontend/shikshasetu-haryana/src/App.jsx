import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
  useNavigate,
} from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import ResetPassword from "./pages/ResetPassword/ResetPassword";
import NewsNotices from "./pages/NewsNotices/NewsNotices";
import Events from "./pages/Events/Events";
import Downloads from "./pages/Download/Downloads";
import CollegeDashboard from "./pages/CollegeDashboard/CollegeDashboard";
import CollegeAdminDashboardV2 from "./pages/CollegeAdminDashboardV2/CollegeAdminDashboardV2";
import CollegeProfile from "./pages/Colleges/CollegeProfile";
import Home from "./pages/Home/Home";
import Schemes from "./pages/Schemes/Schemes";
import Colleges from "./pages/Colleges/Colleges";
import About from "./pages/About/About";
import UserManual from "./pages/UserManual/UserManual";
import CollegeProfileForm from "./pages/CollegeProfile/CollegeProfileForm";
import SelfAssessmentForm from "./pages/SelfAssessment/SelfAssessmentForm";
import AnnualActionPlanForm from "./pages/AnnualActionPlan/AnnualActionPlanForm";
import FormsList from "./pages/FormsList/FormsList";
import Unauthorized from "./pages/Unauthorized/Unauthorized";
import NotFound from "./pages/NotFound/NotFound";
import { Analytics } from "@vercel/analytics/react";
import GlobalLoader from "./components/GlobalLoader/GlobalLoader";
import CollegeFormViewer from "./pages/CollegeDashboard/CollegeFormViewer";
import Toast from "./components/Toast/Toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { getDefaultDashboardPath } from "./utils/auth";
import ApplicationDetail from "./pages/AdminApplications/ApplicationDetail";
import MentorApplicationDetail from "./pages/MentorDashboard/components/MentorApplicationDetail";
import MentorDashboard from "./pages/MentorDashboard/MentorDashboard";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!allowedRoles || allowedRoles.length === 0) {
    return children;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children; // return children
};

const AdminFormViewerWrapper = ({ formNameSlug: propFormNameSlug }) => {
  const { id, collegeId, formNameSlug: pathFormNameSlug, formId, institutionCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const resolvedFormNameSlug = propFormNameSlug || pathFormNameSlug;
  const resolvedFormId = formId || id;
  const resolvedCollegeCode = institutionCode || collegeId;

  const isMentor = user?.role === "mentor";
  const backPath = isMentor
    ? "/mentor/dashboard"
    : "/admin/dashboard/applications";

  const sidebarItems = isMentor
    ? [
      {
        id: "dashboard",
        label: "Dashboard",
        path: "/mentor/dashboard",
        icon: "LayoutDashboard",
      },
      {
        id: "assigned",
        label: "My Colleges",
        path: "/mentor/dashboard",
        icon: "FolderOpen",
      },
    ]
    : [
      {
        id: "dashboard",
        label: "Dashboard",
        path: "/admin/dashboard",
        icon: "LayoutDashboard",
      },
      {
        id: "applications",
        label: "Applications",
        path: "/admin/dashboard/applications",
        icon: "FileSpreadsheet",
      },
    ];

  const sidebarTitle = isMentor ? "Mentor Portal" : "Admin Portal";
  const topbarMode = isMentor ? "mentor" : "admin";

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const triggerToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  return (
    <>
      <CollegeFormViewer
        formNameSlug={resolvedFormNameSlug}
        formId={resolvedFormId}
        collegeCode={resolvedCollegeCode}
        navigate={navigate}
        triggerToast={triggerToast}
        isAdminView={true}
        readOnly={true}
        backPath={backPath}
        sidebarItems={sidebarItems}
        sidebarTitle={sidebarTitle}
        topbarMode={topbarMode}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
    </>
  );
};

const DynamicFormViewer = () => {
  const { user } = useAuth();
  if (user?.role === "principal") {
    return <CollegeDashboard />;
  }
  return <AdminFormViewerWrapper />;
};

const AppRoutes = () => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const showAuthNavbar =
    location.pathname === "/auth/login" ||
    location.pathname === "/auth/register" ||
    location.pathname === "/auth/forgot-password" ||
    location.pathname === "/auth/reset-password";

  const rootRedirect = isAuthenticated
    ? getDefaultDashboardPath(user?.role, user?.college?.code)
    : "/auth/login";


  return (
    <div className="app-container">
      {showAuthNavbar ? <Navbar /> : null}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={<Navigate to="/auth/login" replace />}
          />
          <Route
            path="/signup"
            element={<Navigate to="/auth/register" replace />}
          />
          <Route
            path="/forgot-password"
            element={<Navigate to="/auth/forgot-password" replace />}
          />
          <Route
            path="/reset-password"
            element={<Navigate to="/auth/reset-password" replace />}
          />
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Signup />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/colleges" element={<Colleges />} />
          <Route path="/about" element={<About />} />
          <Route path="/user-manual" element={<UserManual />} />
          <Route path="/news-notices" element={<NewsNotices />} />
          <Route path="/events" element={<Events />} />
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/colleges/:id" element={<CollegeProfile />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Generic, scalable RESTful institution routes */}
          <Route
            path="/institutions/:institutionCode/dashboard"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <CollegeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institutions/:institutionCode/dashboard/:tab"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <CollegeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institutions/:institutionCode/dashboard/forms/:formNameSlug/:formId"
            element={
              <ProtectedRoute allowedRoles={["principal", "admin", "mentor"]}>
                <DynamicFormViewer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/:institutionCode/dashboard"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <CollegeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/:institutionCode/dashboard/:tab"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <CollegeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/institution/:institutionCode/dashboard/forms/:formNameSlug/:formId"
            element={
              <ProtectedRoute allowedRoles={["principal", "admin", "mentor"]}>
                <DynamicFormViewer />
              </ProtectedRoute>
            }
          />

          <Route
            path="/institutions/:institutionCode/forms"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <FormsList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/institutions/:institutionCode/profile"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <CollegeProfileForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/institutions/:institutionCode/self-assessment"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <SelfAssessmentForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/institutions/:institutionCode/action-plan"
            element={
              <ProtectedRoute allowedRoles={["principal"]}>
                <AnnualActionPlanForm />
              </ProtectedRoute>
            }
          />

          {/* Backward compatibility redirects for existing active sessions */}
          <Route
            path="/college/dashboard"
            element={<Navigate to={user?.college?.code ? `/institutions/${user.college.code}/dashboard` : "/auth/login"} replace />}
          />
          <Route
            path="/forms"
            element={<Navigate to={user?.college?.code ? `/institutions/${user.college.code}/dashboard/forms` : "/auth/login"} replace />}
          />
          <Route
            path="/college/profile"
            element={<Navigate to={user?.college?.code ? `/institutions/${user.college.code}/dashboard/forms/college-profile/new` : "/auth/login"} replace />}
          />
          <Route
            path="/college/self-assessment"
            element={<Navigate to={user?.college?.code ? `/institutions/${user.college.code}/dashboard/forms/self-assessment/new` : "/auth/login"} replace />}
          />

          <Route
            path="/admin/college-profile/:id"
            element={
              <ProtectedRoute allowedRoles={["admin", "mentor"]}>
                <AdminFormViewerWrapper formNameSlug="college-profile" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/forms/college-profile/:id/:collegeId"
            element={
              <ProtectedRoute allowedRoles={["admin", "mentor"]}>
                <AdminFormViewerWrapper formNameSlug="college-profile" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/self-assessment/:id"
            element={
              <ProtectedRoute allowedRoles={["admin", "mentor"]}>
                <AdminFormViewerWrapper formNameSlug="self-assessment" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/forms/self-assessment/:id/:collegeId"
            element={
              <ProtectedRoute allowedRoles={["admin", "mentor"]}>
                <AdminFormViewerWrapper formNameSlug="self-assessment" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/action-plan/:id"
            element={
              <ProtectedRoute allowedRoles={["admin", "mentor"]}>
                <AdminFormViewerWrapper formNameSlug="action-plan" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/forms/action-plan/:id/:collegeId"
            element={
              <ProtectedRoute allowedRoles={["admin", "mentor"]}>
                <AdminFormViewerWrapper formNameSlug="action-plan" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <CollegeAdminDashboardV2 />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/:tab"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <CollegeAdminDashboardV2 />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/applications/:applicationId"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <ApplicationDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/dashboard/applications/:applicationId"
            element={
              <ProtectedRoute allowedRoles={["mentor"]}>
                <MentorApplicationDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/mentor/dashboard"
            element={
              <ProtectedRoute allowedRoles={["mentor"]}>
                <MentorDashboard />
              </ProtectedRoute>
            }
          />
          {/* Backward compatibility redirect */}
          <Route
            path="/committee/dashboard"
            element={<Navigate to="/mentor/dashboard" replace />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Analytics />
    </div>
  );
};

function App() {
  const [showLoader, setShowLoader] = useState(true);

  return (
    <AuthProvider>
      <Router>
        {showLoader ? (
          <GlobalLoader onComplete={() => setShowLoader(false)} />
        ) : (
          <AppRoutes />
        )}
      </Router>
    </AuthProvider>
  );
}

export default App;
