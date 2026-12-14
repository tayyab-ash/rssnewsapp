import { Link } from "react-router-dom";
import styles from "./Public.module.css";
import Logo from "../../ui/Logo";
import useTitle from "../../ui/useTitle";
import { ThemeToggle } from "../../theme/theme";

// The frame around the login and signup forms.
function AuthLayout({ title, notice, children }) {
  useTitle(title);
  return (
    <main className={styles.auth}>
      <div className={styles.authHead}>
        <Link to="/">
          <Logo />
        </Link>
        <ThemeToggle />
      </div>
      <h1>{title}</h1>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      {children}
    </main>
  );
}

export default AuthLayout;
