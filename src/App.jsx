import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { BookingModalProvider } from './context/BookingModalContext';
import { SiteProvider } from './context/SiteContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const SpecialtyHubPage = lazy(() => import('./pages/SpecialtyHubPage'));
const ProvidersPage = lazy(() => import('./pages/ProvidersPage'));
const LocationsPage = lazy(() => import('./pages/LocationsPage'));
const BlogsPage = lazy(() => import('./pages/BlogsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AppointmentPage = lazy(() => import('./pages/AppointmentPage'));
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'));
const DynamicSlugPage = lazy(() => import('./pages/DynamicSlugPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const ProtectedRoute = lazy(() => import('./admin/ProtectedRoute'));
const AdminLoginPage = lazy(() => import('./admin/pages/LoginPage'));
const DashboardPage = lazy(() => import('./admin/pages/DashboardPage'));
const ProvidersAdminPage = lazy(() => import('./admin/pages/ProvidersAdminPage'));
const AppointmentsAdminPage = lazy(() => import('./admin/pages/AppointmentsAdminPage'));
const DoctorInquiriesAdminPage = lazy(() => import('./admin/pages/DoctorInquiriesAdminPage'));
const BlogsAdminPage = lazy(() => import('./admin/pages/BlogsAdminPage'));
const CategoriesAdminPage = lazy(() => import('./admin/pages/CategoriesAdminPage'));
const LocationsAdminPage = lazy(() => import('./admin/pages/LocationsAdminPage'));
const SpecialtiesAdminPage = lazy(() => import('./admin/pages/SpecialtiesAdminPage'));
const InsuranceAdminPage = lazy(() => import('./admin/pages/InsuranceAdminPage'));
const FaqsAdminPage = lazy(() => import('./admin/pages/FaqsAdminPage'));
const MasterDataAdminPage = lazy(() => import('./admin/pages/MasterDataAdminPage'));
const PageContentAdminPage = lazy(() => import('./admin/pages/PageContentAdminPage'));
const SitemapAdminPage = lazy(() => import('./admin/pages/SitemapAdminPage'));
const RedirectsAdminPage = lazy(() => import('./admin/pages/RedirectsAdminPage'));
const SettingsAdminPage = lazy(() => import('./admin/pages/SettingsAdminPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicRoutes() {
  return (
    <>
      <Header />
      <main>
        <Suspense fallback={<div style={{ minHeight: '55vh' }} />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about-us" element={<AboutPage />} />
            <Route path="/about-us/" element={<AboutPage />} />
            <Route path="/specialty" element={<SpecialtyHubPage />} />
            <Route path="/specialty/" element={<SpecialtyHubPage />} />
            <Route path="/providers" element={<ProvidersPage />} />
            <Route path="/providers/" element={<ProvidersPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/locations/" element={<LocationsPage />} />
            <Route path="/blogs" element={<BlogsPage />} />
            <Route path="/blogs/" element={<BlogsPage />} />
            <Route path="/category/:categorySlug" element={<BlogsPage />} />
            <Route path="/category/:categorySlug/" element={<BlogsPage />} />
            <Route path="/contact-us" element={<ContactPage />} />
            <Route path="/contact-us/" element={<ContactPage />} />
            <Route path="/request-an-appointment" element={<AppointmentPage />} />
            <Route path="/request-an-appointment/" element={<AppointmentPage />} />
            <Route path="/thank-you" element={<ThankYouPage />} />
            <Route path="/thank-you/" element={<ThankYouPage />} />
            <Route path="/:slug/*" element={<DynamicSlugPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <AuthProvider>
        <BookingModalProvider>
          <ScrollToTop />
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <Routes>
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
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="providers" element={<ProvidersAdminPage />} />
                <Route path="appointments" element={<AppointmentsAdminPage />} />
                <Route path="doctor-inquiries" element={<DoctorInquiriesAdminPage />} />
                <Route path="blogs" element={<BlogsAdminPage />} />
                <Route path="categories" element={<CategoriesAdminPage />} />
                <Route path="locations" element={<LocationsAdminPage />} />
                <Route path="specialties" element={<SpecialtiesAdminPage />} />
                <Route path="insurance" element={<InsuranceAdminPage />} />
                <Route path="faqs" element={<FaqsAdminPage />} />
                <Route path="master" element={<MasterDataAdminPage />} />
                <Route path="seo/sitemap" element={<SitemapAdminPage />} />
                <Route path="seo/redirects" element={<RedirectsAdminPage />} />
                <Route path="seo/page-content" element={<PageContentAdminPage />} />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute roles={['super_admin', 'admin']}>
                      <SettingsAdminPage />
                    </ProtectedRoute>
                  }
                />
              </Route>
              <Route path="/*" element={<PublicRoutes />} />
            </Routes>
          </Suspense>
          <ToastContainer position="top-right" autoClose={3000} newestOnTop pauseOnHover theme="colored" />
        </BookingModalProvider>
      </AuthProvider>
    </SiteProvider>
  );
}
