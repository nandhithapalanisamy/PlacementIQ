import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentOverview from './pages/student/StudentOverview';
import StudentProfile from './pages/student/StudentProfile';
import SkillDNA from './pages/student/SkillDNA';
import PlacementReadiness from './pages/student/PlacementReadiness';
import PlacementPrediction from './pages/student/PlacementPrediction';
import CareerSimulator from './pages/student/CareerSimulator';
import ResumeAnalyzer from './pages/student/ResumeAnalyzer';
import MockInterview from './pages/student/MockInterview';
import Assessments from './pages/student/Assessments';
import CodingAnalytics from './pages/student/CodingAnalytics';
import CompanyExplorer from './pages/student/CompanyExplorer';
import EligibilityScanner from './pages/student/EligibilityScanner';
import SkillGapHeatmap from './pages/student/SkillGapHeatmap';
import LearningRoadmap from './pages/student/LearningRoadmap';
import PlacementPassport from './pages/student/PlacementPassport';
import RecruitmentSimulation from './pages/student/RecruitmentSimulation';
import Notifications from './pages/student/Notifications';

// Officer Pages
import OfficerOverview from './pages/officer/OfficerOverview';
import StudentDirectory from './pages/officer/StudentDirectory';
import StudentAnalytics from './pages/officer/StudentAnalytics';
import CompanyManagement from './pages/officer/CompanyManagement';
import RecruitmentDrives from './pages/officer/RecruitmentDrives';
import BulkEligibilityScanner from './pages/officer/BulkEligibilityScanner';
import RoleMatchingView from './pages/officer/RoleMatchingView';
import RecruitmentFunnelView from './pages/officer/RecruitmentFunnelView';
import CampusTalentMap from './pages/officer/CampusTalentMap';
import SkillDemandAnalytics from './pages/officer/SkillDemandAnalytics';
import PlacementForecastingView from './pages/officer/PlacementForecastingView';
import ReportsView from './pages/officer/ReportsView';

// Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import UserManagement from './pages/admin/UserManagement';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import AuditLogsView from './pages/admin/AuditLogsView';

// Route Guards
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-400">Authenticating session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'officer') return <Navigate to="/officer" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/landing" replace />;
  }

  if (user.role === 'officer') return <Navigate to="/officer" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return <StudentOverview />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Main Authenticated Wrapper */}
      <Route element={<MainLayout />}>
        {/* Student Routes */}
        <Route path="/" element={<RootRedirect />} />
        <Route path="/overview" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><StudentOverview /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><StudentProfile /></ProtectedRoute>} />
        <Route path="/skill-dna" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><SkillDNA /></ProtectedRoute>} />
        <Route path="/readiness" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><PlacementReadiness /></ProtectedRoute>} />
        <Route path="/prediction" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><PlacementPrediction /></ProtectedRoute>} />
        <Route path="/simulator" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><CareerSimulator /></ProtectedRoute>} />
        <Route path="/resume" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><ResumeAnalyzer /></ProtectedRoute>} />
        <Route path="/mock-interview" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><MockInterview /></ProtectedRoute>} />
        <Route path="/assessments" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><Assessments /></ProtectedRoute>} />
        <Route path="/coding" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><CodingAnalytics /></ProtectedRoute>} />
        <Route path="/companies" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><CompanyExplorer /></ProtectedRoute>} />
        <Route path="/eligibility" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><EligibilityScanner /></ProtectedRoute>} />
        <Route path="/skill-gap" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><SkillGapHeatmap /></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><LearningRoadmap /></ProtectedRoute>} />
        <Route path="/passport" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><PlacementPassport /></ProtectedRoute>} />
        <Route path="/recruitment-sim" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><RecruitmentSimulation /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute allowedRoles={['student', 'officer', 'admin']}><Notifications /></ProtectedRoute>} />

        {/* Placement Officer Routes */}
        <Route path="/officer" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><OfficerOverview /></ProtectedRoute>} />
        <Route path="/officer/students" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><StudentDirectory /></ProtectedRoute>} />
        <Route path="/officer/analytics" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><StudentAnalytics /></ProtectedRoute>} />
        <Route path="/officer/companies" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><CompanyManagement /></ProtectedRoute>} />
        <Route path="/officer/drives" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><RecruitmentDrives /></ProtectedRoute>} />
        <Route path="/officer/eligibility" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><BulkEligibilityScanner /></ProtectedRoute>} />
        <Route path="/officer/roles" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><RoleMatchingView /></ProtectedRoute>} />
        <Route path="/officer/funnel" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><RecruitmentFunnelView /></ProtectedRoute>} />
        <Route path="/officer/talent-map" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><CampusTalentMap /></ProtectedRoute>} />
        <Route path="/officer/demand" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><SkillDemandAnalytics /></ProtectedRoute>} />
        <Route path="/officer/forecasting" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><PlacementForecastingView /></ProtectedRoute>} />
        <Route path="/officer/reports" element={<ProtectedRoute allowedRoles={['officer', 'admin']}><ReportsView /></ProtectedRoute>} />

        {/* Administrator Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminOverview /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagement /></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><DepartmentManagement /></ProtectedRoute>} />
        <Route path="/admin/batches" element={<ProtectedRoute allowedRoles={['admin']}><DepartmentManagement /></ProtectedRoute>} />
        <Route path="/admin/audit-logs" element={<ProtectedRoute allowedRoles={['admin']}><AuditLogsView /></ProtectedRoute>} />
      </Route>

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/landing" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
