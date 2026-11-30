import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { lazy, Suspense } from 'react';

// Lightweight skeleton — only the content area shows loading, navbar stays visible
function PageSkeleton() {
  return (
    <div className="flex-1 animate-pulse p-8 space-y-6 max-w-4xl mx-auto w-full">
      <div className="h-8 bg-card rounded-xl w-2/5" />
      <div className="h-4 bg-card rounded-lg w-3/5" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 bg-card rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

// Public pages — HomePage is statically imported for instant 0.1s render; subpages are lazy loaded
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import HomePage from './pages/public/HomePage';
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const SkillsPage = lazy(() => import('./pages/public/SkillsPage'));
const ProjectsPage = lazy(() => import('./pages/public/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage'));
const CertificatesPage = lazy(() => import('./pages/public/CertificatesPage'));
const AchievementsPage = lazy(() => import('./pages/public/AchievementsPage'));
const GalleryPage = lazy(() => import('./pages/public/GalleryPage'));
const ResumePage = lazy(() => import('./pages/public/ResumePage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

// Admin pages
const LoginPage = lazy(() => import('./pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/admin/ProfilePage'));
const ProjectsAdminPage = lazy(() => import('./pages/admin/ProjectsAdminPage'));
const ProjectEditPage = lazy(() => import('./pages/admin/ProjectEditPage'));
const CertificatesAdminPage = lazy(() => import('./pages/admin/CertificatesAdminPage'));
const CertificateEditPage = lazy(() => import('./pages/admin/CertificateEditPage'));
const AchievementsAdminPage = lazy(() => import('./pages/admin/AchievementsAdminPage'));
const AchievementEditPage = lazy(() => import('./pages/admin/AchievementEditPage'));
const SkillsAdminPage = lazy(() => import('./pages/admin/SkillsAdminPage'));
const EducationAdminPage = lazy(() => import('./pages/admin/EducationAdminPage'));
const ExperienceAdminPage = lazy(() => import('./pages/admin/ExperienceAdminPage'));
const GalleryAdminPage = lazy(() => import('./pages/admin/GalleryAdminPage'));
const ResumeAdminPage = lazy(() => import('./pages/admin/ResumeAdminPage'));
const SocialLinksAdminPage = lazy(() => import('./pages/admin/SocialLinksAdminPage'));
const MessagesAdminPage = lazy(() => import('./pages/admin/MessagesAdminPage'));
const SettingsAdminPage = lazy(() => import('./pages/admin/SettingsAdminPage'));
const VisitorAnalyticsPage = lazy(() => import('./pages/admin/VisitorAnalyticsPage'));
const MediaLinksAdminPage = lazy(() => import('./pages/admin/MediaLinksAdminPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't spam backend on every window click/tab switch
      refetchOnWindowFocus: false,
      // Re-fetch on reconnect when internet reconnects
      refetchOnReconnect: 'always',
      // Keep unused cached data for 1 hour in memory for instant navigation without skeleton flash
      gcTime: 60 * 60 * 1000,
      // 30 seconds stale time: gives instant navigation while keeping data fresh and avoiding request flood
      staleTime: 30 * 1000,
      // Retry once on failure
      retry: 1,
      retryDelay: 1000,
    },
  },
});

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              {/* Public routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/skills" element={<SkillsPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/achievements" element={<AchievementsPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Admin routes */}
              <Route path="/admin/login" element={<LoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="projects" element={<ProjectsAdminPage />} />
                <Route path="projects/new" element={<ProjectEditPage />} />
                <Route path="projects/:id/edit" element={<ProjectEditPage />} />
                <Route path="certificates" element={<CertificatesAdminPage />} />
                <Route path="certificates/new" element={<CertificateEditPage />} />
                <Route path="certificates/:id/edit" element={<CertificateEditPage />} />
                <Route path="achievements" element={<AchievementsAdminPage />} />
                <Route path="achievements/new" element={<AchievementEditPage />} />
                <Route path="achievements/:id/edit" element={<AchievementEditPage />} />
                <Route path="skills" element={<SkillsAdminPage />} />
                <Route path="education" element={<EducationAdminPage />} />
                <Route path="experience" element={<ExperienceAdminPage />} />
                <Route path="gallery" element={<GalleryAdminPage />} />
                <Route path="resume" element={<ResumeAdminPage />} />
                <Route path="social-links" element={<SocialLinksAdminPage />} />
                <Route path="media-links" element={<MediaLinksAdminPage />} />
                <Route path="messages" element={<MessagesAdminPage />} />
                <Route path="settings" element={<SettingsAdminPage />} />
                <Route path="visitors" element={<VisitorAnalyticsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster />
      </QueryClientProvider>
    </HelmetProvider>
  );
}
