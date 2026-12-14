import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Sends visitors who are not logged in to the login page, and back here after.
function RequireAuth({ children }) {
  const { isLoggedIn, endReason } = useAuth();
  const location = useLocation();
  if (isLoggedIn) return children;
  // After "Log out" the app is already on its way to the landing page.
  if (endReason === "logout") return null;
  return (
    <Navigate
      to="/login"
      replace
      state={{ from: location, expired: endReason === "expired" }}
    />
  );
}

export default RequireAuth;
