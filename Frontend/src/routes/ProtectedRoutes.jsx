import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";

const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, isAuth, loading } = useAuth(); // ✅ Use isAuth function

  if (loading) {
    return <Loader />;
  }

  if (!isAuth()) {
    // ✅ Call isAuth()
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
