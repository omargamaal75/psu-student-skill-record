import { Route, Routes } from 'react-router-dom';

import { DashboardLayout } from '../components/layout/DashboardLayout';
import { AdminRoute, ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AchievementsPage } from '../pages/achievements/AchievementsPage';
import { ActivitiesPage } from '../pages/activities/ActivitiesPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { CoursesPage } from '../pages/courses/CoursesPage';
import { MyProfilePage } from '../pages/dashboard/MyProfilePage';
import { OverviewPage } from '../pages/dashboard/OverviewPage';
import { ProfilePreviewPage } from '../pages/dashboard/ProfilePreviewPage';
import { ExperiencesPage } from '../pages/experiences/ExperiencesPage';
import { ProfessionalLinksPage } from '../pages/links/ProfessionalLinksPage';
import { ProjectsPage } from '../pages/projects/ProjectsPage';
import { LandingPage } from '../pages/public/LandingPage';
import { NotFoundPage } from '../pages/public/NotFoundPage';
import { PrivacyPolicyPage } from '../pages/public/PrivacyPolicyPage';
import { PublicProfilePage } from '../pages/public/PublicProfilePage';
import { TermsPage } from '../pages/public/TermsPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { SkillsPage } from '../pages/skills/SkillsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/students/:slug" element={<PublicProfilePage />} />

      {/* Protected Student Workspace */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="profile" element={<MyProfilePage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="experiences" element={<ExperiencesPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="links" element={<ProfessionalLinksPage />} />
          <Route path="preview" element={<ProfilePreviewPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Protected Admin Dashboard */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboardPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
