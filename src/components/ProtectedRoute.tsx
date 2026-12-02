import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowGuest?: boolean;
}

export const ProtectedRoute = ({
  children,
  allowGuest = false,
}: ProtectedRouteProps) => {
  const { user, isGuest, loading } = useAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 w-full min-h-screen flex items-center justify-center bg-background safe-area-inset">
        <div className="animate-pulse-soft">
          <div className="w-16 h-16 rounded-full bg-gradient-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    if (allowGuest && isGuest) {
      return <>{children}</>;
    }

    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};
