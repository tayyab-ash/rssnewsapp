import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api, AUTH_EXPIRED_EVENT, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken);
  // Why the session ended: "logout" (the user chose to) or "expired" (the API
  // refused the token). Signed-in pages use it to decide where to go.
  const [endReason, setEndReason] = useState(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const me = useQuery({
    queryKey: ["me", token],
    queryFn: () => api("/auth/me").then((d) => d.user),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
  });

  const startSession = useCallback(
    ({ token: newToken, user }) => {
      queryClient.clear();
      setToken(newToken);
      setTokenState(newToken);
      setEndReason(null);
      queryClient.setQueryData(["me", newToken], user);
    },
    [queryClient]
  );

  const endSession = useCallback(
    (reason) => {
      setToken(null);
      setTokenState(null);
      setEndReason(reason);
      queryClient.clear();
    },
    [queryClient]
  );

  const login = useCallback(
    (email, password) =>
      api("/auth/login", { method: "POST", body: { email, password } }).then(startSession),
    [startSession]
  );

  const signup = useCallback(
    (fields) => api("/auth/signup", { method: "POST", body: fields }).then(startSession),
    [startSession]
  );

  const logout = useCallback(() => {
    endSession("logout");
    navigate("/", { replace: true });
  }, [endSession, navigate]);

  // The API refused the token (expired, or the account is gone).
  // RequireAuth then sends the user to the login page with a message.
  useEffect(() => {
    const onExpired = () => endSession("expired");
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [endSession]);

  const value = useMemo(
    () => ({ isLoggedIn: Boolean(token), endReason, user: me.data || null, login, signup, logout }),
    [token, endReason, me.data, login, signup, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
