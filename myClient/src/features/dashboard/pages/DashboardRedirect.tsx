import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export default function DashboardRedirect() {
  const { user } = useAuth();

  if (user?.role === "Admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (user?.role === "StoreOwner") {
    return <Navigate to="/store-owner/dashboard" replace />;
  }

  if (user?.role === "Customer") {
    return <Navigate to="/customer/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}
