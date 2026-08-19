import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Loader from "../components/common/Loader";

export default function ProtectedRoute() {
  const { isAuthenticated, initialized, isLoading } = useSelector((state) => state.auth);
  const location = useLocation();
  if (!initialized || isLoading && !isAuthenticated) return <Loader fullPage />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
}
