import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Loader from "../components/common/Loader";

export default function PublicRoute() {
  const { isAuthenticated, initialized } = useSelector((state) => state.auth);
  if (!initialized) return <Loader fullPage />;
  return isAuthenticated ? <Navigate to="/profile" replace /> : <Outlet />;
}
