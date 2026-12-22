import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

const HomePage = lazy(() => import('./pages/public/HomePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const SkillsPage = lazy(() => import('./pages/public/SkillsPage'));
const ProjectsPage = lazy(() => import('./pages/public/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const EducationPage = lazy(() => import('./pages/public/EducationPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProfilePage = lazy(() => import('./pages/admin/AdminProfilePage'));
const AdminProjectsPage = lazy(() => import('./pages/admin/AdminProjectsPage'));
const AdminProjectFormPage = lazy(() => import('./pages/admin/AdminProjectFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminTechnologiesPage = lazy(() => import('./pages/admin/AdminTechnologiesPage'));
const AdminSkillsPage = lazy(() => import('./pages/admin/AdminSkillsPage'));
const AdminExperiencePage = lazy(() => import('./pages/admin/AdminExperiencePage'));
const AdminEducationPage = lazy(() => import('./pages/admin/AdminEducationPage'));
const AdminCertificatesPage = lazy(() => import('./pages/admin/AdminCertificatesPage'));
const AdminAchievementsPage = lazy(() => import('./pages/admin/AdminAchievementsPage'));
const AdminResumePage = lazy(() => import('./pages/admin/AdminResumePage'));
const AdminMediaPage = lazy(() => import('./pages/admin/AdminMediaPage'));
const AdminMessagesPage = lazy(() => import('./pages/admin/AdminMessagesPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          {/* Public Portfolio System */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/education" element={<EducationPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Private Admin Management System */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="projects/create" element={<AdminProjectFormPage />} />
            <Route path="projects/:id/edit" element={<AdminProjectFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="technologies" element={<AdminTechnologiesPage />} />
            <Route path="skills" element={<AdminSkillsPage />} />
            <Route path="experience" element={<AdminExperiencePage />} />
            <Route path="education" element={<AdminEducationPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
            <Route path="achievements" element={<AdminAchievementsPage />} />
            <Route path="resume" element={<AdminResumePage />} />
            <Route path="media" element={<AdminMediaPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
