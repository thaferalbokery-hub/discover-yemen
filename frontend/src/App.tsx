import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import AuthCallback from './pages/AuthCallback';
import AuthError from './pages/AuthError';
import { AuthProvider } from './hooks/useAuth';
import { GovernoratesPage, GovernorateDetailPage } from './pages/Governorates';
import { DestinationsPage, DestinationDetailPage } from './pages/Destinations';
import CulturePage from './pages/Culture';
import { EventsPage, GuidesPage } from './pages/EventsAndGuides';
import SearchPage from './pages/SearchPage';
import TripsPage from './pages/Trips';
import { FavoritesPage, UserDashboardPage, ProfilePage } from './pages/UserArea';
import AdminPanel from './pages/AdminPanel';
import ReportsPage from './pages/Reports';
import NotFoundPage from './pages/NotFound';

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Index />} />
    <Route path="/governorates" element={<GovernoratesPage />} />
    <Route path="/governorates/:id" element={<GovernorateDetailPage />} />
    <Route path="/destinations" element={<DestinationsPage />} />
    <Route path="/destinations/:id" element={<DestinationDetailPage />} />
    <Route path="/culture" element={<CulturePage />} />
    <Route path="/events" element={<EventsPage />} />
    <Route path="/guides" element={<GuidesPage />} />
    <Route path="/search" element={<SearchPage />} />
    <Route path="/trips" element={<TripsPage />} />
    <Route path="/favorites" element={<FavoritesPage />} />
    <Route path="/dashboard" element={<UserDashboardPage />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/admin" element={<AdminPanel />} />
    <Route path="/admin/reports" element={<ReportsPage />} />
    <Route path="/auth/callback" element={<AuthCallback />} />
    <Route path="/auth/error" element={<AuthError />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
export { AppRoutes };