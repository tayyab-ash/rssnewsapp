import { useState } from "react";
import styles from "./UserAccount.module.css";
import { useAuth } from "../../../auth/AuthContext";
import { useLogoutDialog } from "./ConfirmLogout";

const inputClass = `${styles["form-control"]} form-control`;

function Field({ id, label, error, ...input }) {
  return (
    <div className="mb-4">
      <label className="form-label mb-2" htmlFor={id}>
        {label}
      </label>
      <input id={id} name={id} className={inputClass} {...input} />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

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

function SaveResult({ save, text }) {
  if (save.errors.form) {
    return (
      <p className={styles.error} role="alert">
        {save.errors.form}
      </p>
    );
  }
  return save.saved ? (
    <p className={styles.saved} role="status">
      {text}
    </p>
  ) : null;
}

function DetailsForm({ user }) {
  const { updateProfile } = useAuth();
  const save = useSave();
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const emailChanged = email.trim().toLowerCase() !== user.email;

  const submit = async (e) => {
    e.preventDefault();
    const changes = { firstName, lastName };
    if (emailChanged) Object.assign(changes, { email, currentPassword });
    if (await save.run(() => updateProfile(changes))) setCurrentPassword("");
  };

  return (
    <form onSubmit={submit}>
      <Field
        id="firstName"
        label="First Name"
        autoComplete="given-name"
        required
        maxLength={50}
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        error={save.errors.firstName}
      />
      <Field
        id="lastName"
        label="Last Name"
        autoComplete="family-name"
        required
        maxLength={50}
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        error={save.errors.lastName}
      />
      <Field
        id="email"
        label="Email Address"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={save.errors.email}
      />
      {emailChanged && (
        <Field
          id="emailPassword"
          label="Current password, to change your email"
          type="password"
          autoComplete="current-password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={save.errors.currentPassword}
        />
      )}
      <SaveResult save={save} text="Your changes are saved." />
      <button disabled={save.saving}>Save Changes</button>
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
    <form onSubmit={submit} className="mt-5">
      <h3 className={styles.sectionTitle}>Change password</h3>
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
        label="New password"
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
      <SaveResult save={save} text="Your password is changed. Other devices are logged out." />
      <button disabled={save.saving}>Change Password</button>
    </form>
  );
}

function UserAccount() {
  const { user } = useAuth();
  const { setIsVisible } = useLogoutDialog();
  return (
    <div>
      <div className={`${styles.userContainer}`}>
        <div className={`${styles.innerContainer} `}>
          <div>
            <h2>Profile</h2>
          </div>
          <hr />
          <div className="row mt-5">
            <div className="col-lg-6">
              <div className={`${styles.imgContainer}`} aria-hidden="true">
                {user && `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()}
              </div>
            </div>
            <div className={`${styles.userDetail} col-lg-6 mt-4`}>
              {user ? (
                <>
                  <DetailsForm key={user.id} user={user} />
                  <PasswordForm />
                </>
              ) : (
                <p>Loading...</p>
              )}
              <div className={`${styles.logoutBtn}`}>
                <button onClick={() => setIsVisible(true)}>Logout</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserAccount;
