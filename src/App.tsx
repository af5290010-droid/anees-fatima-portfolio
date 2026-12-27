/**
 * Application root configuring providers (Auth, SiteContent, Toast) and routes
 * for the public portfolio (/), admin login (/admin/login), dashboard (/admin), and 404.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { SiteContentProvider } from './hooks/useSiteContent';
import { ToastProvider } from './hooks/useToast';
import { PortfolioPage } from './pages/PortfolioPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <SiteContentProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<PortfolioPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </SiteContentProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
