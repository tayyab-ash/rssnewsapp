import { useState } from "react";
import { Check } from "lucide-react";
import styles from "./Public.module.css";
import Field from "../../ui/Field";
import useTitle from "../../ui/useTitle";
import { api } from "../../api/client";

const EMPTY = { firstName: "", lastName: "", email: "", message: "" };

function Contact() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle, sending or sent
  useTitle("Contact");

  const onChange = (key) => (e) => {
    setValues({ ...values, [key]: e.target.value });
    setStatus("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setStatus("sending");
    try {
      await api("/contact", { method: "POST", body: values });
      setValues(EMPTY);
      setStatus("sent");
    } catch (error) {
      const fields = error.fieldErrors();
      setErrors(Object.keys(fields).length ? fields : { form: error.message });
      setStatus("idle");
    }
  };

  return (
    <div className={styles.page}>
      <h1>Contact us</h1>
      <p className={styles.lead}>
        Ask a question, suggest a site, or tell us what is not working.
      </p>
      <form className="form" onSubmit={handleSubmit}>
        <div className={styles.two}>
          <Field
            id="fname"
            label="First name"
            autoComplete="given-name"
            required
            value={values.firstName}
            onChange={onChange("firstName")}
            error={errors.firstName}
          />
          <Field
            id="lname"
            label="Last name"
            autoComplete="family-name"
            required
            value={values.lastName}
            onChange={onChange("lastName")}
            error={errors.lastName}
          />
        </div>
        <Field
          id="email"
          label="Email, so we can answer"
          type="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={onChange("email")}
          error={errors.email}
        />
        <Field
          as="textarea"
          id="message"
          label="Message"
          rows="6"
          required
          minLength={10}
          maxLength={5000}
          value={values.message}
          onChange={onChange("message")}
          error={errors.message}
        />
        {errors.form && (
          <p className="error" role="alert">
            {errors.form}
          </p>
        )}
        <div>
          <button className="button primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
        </div>
        <p role="status" className="success">
          {status === "sent" && (
            <>
              <Check size={18} aria-hidden="true" />
              Your message was sent. Thank you.
            </>
          )}
        </p>
      </form>
    </div>
  );
}

export default Contact;
