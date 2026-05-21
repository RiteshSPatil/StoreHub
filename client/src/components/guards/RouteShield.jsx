import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';

// Guard component to protect routes based on role and auth status
const RouteShield = ({ allowedRoles }) => {
  const { isAuthenticated, currentUser, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="shield-loading" id="route-shield-loading">
        <div className="pulse-loader"></div>
        <p>Verifying access...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser?.account_role)) {
    // Redirect to their proper dashboard
    const roleRoutes = {
      ADMIN: "/admin/overview",
      USER: "/stores",
      OWNER: "/my-store"
    };
    const fallback = roleRoutes[currentUser?.account_role] || "/signin";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
};

export default RouteShield;
