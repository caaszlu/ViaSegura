import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

import Index from "./pages/Index";

// Carregamento sob demanda
const Auth = lazy(() => import("./pages/Auth"));
const Map = lazy(() => import("./pages/Map"));
const Report = lazy(() => import("./pages/Report"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const Contacts = lazy(() => import("./pages/Contacts"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Tela de carregamento
const Loading = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-background">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    <p className="mt-4 text-muted-foreground">
      Carregando...
    </p>
  </div>
);

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />

            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />

                <Route
                  path="/map"
                  element={
                    <ProtectedRoute allowGuest>
                      <Map />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/report"
                  element={<ProtectedRoute><Report /></ProtectedRoute>}
                />

                <Route
                  path="/profile"
                  element={<ProtectedRoute><Profile /></ProtectedRoute>}
                />

                <Route
                  path="/settings"
                  element={<ProtectedRoute><Settings /></ProtectedRoute>}
                />

                <Route
                  path="/contacts"
                  element={<ProtectedRoute><Contacts /></ProtectedRoute>}
                />

                <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute allowGuest>
                          <Dashboard />
                        </ProtectedRoute>
                      }
                    />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>

          </TooltipProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;