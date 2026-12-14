import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import styles from "./Public.module.css";
import AuthLayout from "./AuthLayout";
import Field from "../../ui/Field";
import { useAuth } from "../../auth/AuthContext";

function Signup() {
  const [values, setValues] = useState({ fname: "", lname: "", email: "", password: "", cpassword: "" });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { signup, isLoggedIn } = useAuth();

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { fname, lname, email, password, cpassword } = values;
    const problems = {};
    if (password !== cpassword) problems.cpassword = "The passwords do not match.";
    if (!accepted) problems.terms = "Accept the terms and conditions to continue.";
    setErrors(problems);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      await signup({ firstName: fname, lastName: lname, email, password });
      navigate("/home", { replace: true });
    } catch (error) {
      const fields = error.fieldErrors();
      const emailTaken = error.status === 409;
      setErrors({
        fname: fields.firstName,
        lname: fields.lastName,
        email: fields.email || (emailTaken ? error.message : undefined),
        password: fields.password,
        form: Object.keys(fields).length || emailTaken ? undefined : error.message,
      });
      setSubmitting(false);
    }
  };

  if (isLoggedIn && !submitting) return <Navigate to="/home" replace />;

  const field = (id, label, props) => (
    <Field
      id={id}
      label={label}
      required
      value={values[id]}
      onChange={onChange}
      error={errors[id]}
      {...props}
    />
  );

  return (
    <AuthLayout title="Create your account">
      <form className="form" onSubmit={handleSubmit}>
        <div className={styles.two} style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {field("fname", "First name", { autoComplete: "given-name", maxLength: 50 })}
          {field("lname", "Last name", { autoComplete: "family-name", maxLength: 50 })}
        </div>
        {field("email", "Email", { type: "email", autoComplete: "email" })}
        {field("password", "Password, at least 8 characters", {
          type: "password",
          autoComplete: "new-password",
          minLength: 8,
        })}
        {field("cpassword", "Confirm password", { type: "password", autoComplete: "new-password" })}
        <div className="field">
          <div className="check">
            <input
              id="terms"
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              aria-describedby={errors.terms ? "terms-error" : undefined}
            />
            <label htmlFor="terms" style={{ fontWeight: "inherit" }}>
              I accept the{" "}
              <Link to="/terms" target="_blank">
                terms and conditions
              </Link>
            </label>
          </div>
          {errors.terms && (
            <p className="error" id="terms-error" role="alert">
              {errors.terms}
            </p>
          )}
        </div>
        {errors.form && (
          <p className="error" role="alert">
            {errors.form}
          </p>
        )}
        <button type="submit" className="button primary" disabled={submitting}>
          Create account
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Signup;
