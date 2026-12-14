import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import Field from "../../ui/Field";
import { useAuth } from "../../auth/AuthContext";

function Login() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { state } = useLocation();
  const { login, isLoggedIn } = useAuth();
  const from = state?.from?.pathname?.startsWith("/home")
    ? state.from.pathname + (state.from.search || "")
    : "/home";

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(values.email, values.password, remember);
      navigate(from, { replace: true });
    } catch (problem) {
      setError(problem.message);
      setSubmitting(false);
    }
  };

  if (isLoggedIn && !submitting) return <Navigate to="/home" replace />;

  return (
    <AuthLayout
      title="Log in"
      notice={state?.expired && !error && "Your login has expired. Log in again."}
    >
      <form className="form" onSubmit={handleSubmit}>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={onChange}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={values.password}
          onChange={onChange}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          Remember me on this device
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button primary" disabled={submitting}>
          Log in
        </button>
      </form>
      <p>
        New to ZenFeed? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
