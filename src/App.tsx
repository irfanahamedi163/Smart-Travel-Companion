import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import TripPlanner from "./pages/TripPlanner";
import Companions from "./pages/Companions";
import NavAlerts from "./pages/NavAlerts";
import Expenses from "./pages/Expenses";
import Community from "./pages/Community";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import PlannersSpace from "./pages/PlannersSpace";
import CustomerBookings from "./pages/CustomerBookings";
import BookedPackages from "./pages/BookedPackages";
import RequireAuth from "./components/RequireAuth";
import { AuthProvider } from "./context/AuthContext";
import { TripPlannerProvider } from "./context/TripPlannerContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

const queryClient = new QueryClient();
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <TripPlannerProvider>
            <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route
                  path="/dashboard"
                  element={
                    <RequireAuth>
                      <Dashboard />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/planners-space"
                  element={
                    <RequireAuth allowedRoles={["admin"]}>
                      <PlannersSpace />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/customer-bookings"
                  element={
                    <RequireAuth allowedRoles={["admin"]}>
                      <CustomerBookings />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/booked-packages"
                  element={
                    <RequireAuth>
                      <BookedPackages />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/trip-planner"
                  element={
                    <RequireAuth>
                      <TripPlanner />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/companions"
                  element={
                    <RequireAuth>
                      <Companions />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/navigation"
                  element={
                    <RequireAuth>
                      <NavAlerts />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/expenses"
                  element={
                    <RequireAuth>
                      <Expenses />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/community"
                  element={
                    <RequireAuth>
                      <Community />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <RequireAuth>
                      <Profile />
                    </RequireAuth>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
            </BrowserRouter>
          </TripPlannerProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
