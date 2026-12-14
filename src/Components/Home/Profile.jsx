import { useState } from "react";
import { Check, LogOut } from "lucide-react";
import styles from "./Profile.module.css";
import Field from "../../ui/Field";
import useTitle from "../../ui/useTitle";
import { ConfirmModal } from "../../ui/Modal";
import { useAuth } from "../../auth/AuthContext";

// Runs a save and keeps its state: { saving, saved, errors }.
// errors.form holds problems that belong to no single field.
function useSave() {
  const [state, setState] = useState({ saving: false, saved: false, errors: {} });
  const run = async (save) => {
    setState({ saving: true, saved: false, errors: {} });
    try {
      await save();
      setState({ saving: false, saved: true, errors: {} });
      return true;
    } catch (error) {
      const fields = error.fieldErrors();
      setState({
        saving: false,
        saved: false,
        errors: Object.keys(fields).length ? fields : { form: error.message },
      });
      return false;
    }
  };
  return { ...state, run, fail: (errors) => setState({ saving: false, saved: false, errors }) };
}

function SaveButton({ save, label, savedText }) {
  return (
    <>
      {save.errors.form && (
        <p className="error" role="alert">
          {save.errors.form}
        </p>
      )}
      <div className={styles.saveRow}>
        <button className="button primary" disabled={save.saving}>
          {label}
        </button>
        <p role="status" className="success">
          {save.saved && (
            <>
              <Check size={18} aria-hidden="true" />
              {savedText}
            </>
          )}
        </p>
      </div>
    </>
  );
}

function DetailsForm({ user }) {
  const { updateProfile } = useAuth();
  const save = useSave();
  const [values, setValues] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    currentPassword: "",
  });
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });
  const emailChanged = values.email.trim().toLowerCase() !== user.email;

  const submit = async (e) => {
    e.preventDefault();
    const { firstName, lastName, email, currentPassword } = values;
    const changes = { firstName, lastName, ...(emailChanged && { email, currentPassword }) };
    if (await save.run(() => updateProfile(changes))) {
      setValues((v) => ({ ...v, currentPassword: "" }));
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className={styles.names}>
        <Field
          id="firstName"
          label="First name"
          autoComplete="given-name"
          required
          maxLength={50}
          value={values.firstName}
          onChange={set("firstName")}
          error={save.errors.firstName}
        />
        <Field
          id="lastName"
          label="Last name"
          autoComplete="family-name"
          required
          maxLength={50}
          value={values.lastName}
          onChange={set("lastName")}
          error={save.errors.lastName}
        />
      </div>
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={values.email}
        onChange={set("email")}
        error={save.errors.email}
      />
      {emailChanged && (
        <Field
          id="emailPassword"
          label="Current password, to change your email"
          type="password"
          autoComplete="current-password"
          required
          value={values.currentPassword}
          onChange={set("currentPassword")}
          error={save.errors.currentPassword}
        />
      )}
      <SaveButton save={save} label="Save changes" savedText="Your changes are saved." />
    </form>
  );
}

const NO_PASSWORDS = { current: "", next: "", repeat: "" };

function PasswordForm() {
  const { changePassword } = useAuth();
  const save = useSave();
  const [values, setValues] = useState(NO_PASSWORDS);
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (values.next !== values.repeat) {
      save.fail({ repeat: "The passwords do not match." });
      return;
    }
    if (await save.run(() => changePassword(values.current, values.next))) setValues(NO_PASSWORDS);
  };

  return (
    <form className="form" onSubmit={submit}>
      <Field
        id="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        required
        value={values.current}
        onChange={set("current")}
        error={save.errors.currentPassword}
      />
      <Field
        id="newPassword"
        label="New password, at least 8 characters"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        value={values.next}
        onChange={set("next")}
        error={save.errors.newPassword}
      />
      <Field
        id="repeatPassword"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        required
        value={values.repeat}
        onChange={set("repeat")}
        error={save.errors.repeat}
      />
      <SaveButton
        save={save}
        label="Change password"
        savedText="Your password is changed. Other devices are logged out."
      />
    </form>
  );
}

function Profile() {
  const { user, logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  useTitle("Profile");

  return (
    <div className={styles.profile}>
      <h1>Profile</h1>
      {user ? (
        <>
          <section aria-labelledby="details">
            <h2 id="details">Your details</h2>
            <DetailsForm key={user.id} user={user} />
          </section>
          <section aria-labelledby="password">
            <h2 id="password">Password</h2>
            <PasswordForm />
          </section>
        </>
      ) : (
        <p role="status">Loading your profile…</p>
      )}
      <section aria-labelledby="session">
        <h2 id="session">This device</h2>
        <button type="button" className="button" onClick={() => setConfirming(true)}>
          <LogOut size={18} aria-hidden="true" />
          Log out
        </button>
      </section>
      {confirming && (
        <ConfirmModal
          title="Log out of ZenFeed?"
          text="Your folders, pins and saved articles stay in your account."
          action="Yes, log out"
          onClose={() => setConfirming(false)}
          onConfirm={logout}
        />
      )}
    </div>
  );
}

export default Profile;
