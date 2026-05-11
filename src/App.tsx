import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";

import Index from "./pages/Index";
import ServicesPage from "./pages/ServicesPage";
import BookPage from "./pages/BookPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import VehiclesPage from "./pages/VehiclesPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import QueuePage from "./pages/operator/QueuePage";
import BookingDetailPage from "./pages/operator/BookingDetailPage";
import AdminSettingsPage from "./pages/admin/SettingsPage";
import AdminServicesPage from "./pages/admin/AdminServicesPage";
import SchedulePage from "./pages/admin/SchedulePage";
import TemplatesPage from "./pages/admin/TemplatesPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/book" element={<BookPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Customer (authenticated) */}
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/vehicles" element={<ProtectedRoute><VehiclesPage /></ProtectedRoute>} />
            <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />

            {/* Operator */}
            <Route path="/operator/queue" element={<ProtectedRoute requiredRole="operator"><QueuePage /></ProtectedRoute>} />
            <Route path="/operator/booking/:id" element={<ProtectedRoute requiredRole="operator"><BookingDetailPage /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin/settings" element={<ProtectedRoute requiredRole="admin"><AdminSettingsPage /></ProtectedRoute>} />
            <Route path="/admin/services" element={<ProtectedRoute requiredRole="admin"><AdminServicesPage /></ProtectedRoute>} />
            <Route path="/admin/schedule" element={<ProtectedRoute requiredRole="admin"><SchedulePage /></ProtectedRoute>} />
            <Route path="/admin/templates" element={<ProtectedRoute requiredRole="admin"><TemplatesPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
