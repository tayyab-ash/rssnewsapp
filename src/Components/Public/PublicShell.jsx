import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import styles from "./Public.module.css";
import Logo from "../../ui/Logo";
import { ThemeToggle } from "../../theme/theme";
import { useAuth } from "../../auth/AuthContext";

function AccountLinks() {
  const { isLoggedIn } = useAuth();
  if (isLoggedIn) {
    return (
      <Link to="/home" className="button primary">
        Open ZenFeed
      </Link>
    );
  }
  return (
    <>
      <Link to="/login" className="button">
        Log in
      </Link>
      <Link to="/signup" className="button primary">
        Create account
      </Link>
    </>
  );
}

// Header and footer around the pages anyone can open.
function PublicShell({ children }) {
  const [open, setOpen] = useState(false);
  const MenuIcon = open ? X : Menu;
  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link to="/">
          <Logo />
        </Link>
        <div className={styles.headerTools}>
          <ThemeToggle />
          <button
            type="button"
            className={`icon-button ${styles.menuButton}`}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            <MenuIcon size={22} aria-hidden="true" />
          </button>
        </div>
        <nav
          id="site-menu"
          aria-label="Main"
          className={`${styles.menu} ${open ? styles.menuOpen : ""}`}
          onClick={() => setOpen(false)}
        >
          <NavLink to="/aboutus" className={styles.navLink}>
            About
          </NavLink>
          <NavLink to="/contactus" className={styles.navLink}>
            Contact
          </NavLink>
          <AccountLinks />
        </nav>
      </header>

      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>

      <footer className={styles.footer}>
        <div>
          <Logo width={96} />
          <p className="muted">The news sites you choose, in one list you can finish.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            <li>
              <Link to="/aboutus">About</Link>
            </li>
            <li>
              <Link to="/contactus">Contact</Link>
            </li>
            <li>
              <Link to="/terms">Terms and conditions</Link>
            </li>
          </ul>
        </nav>
        <ul className="muted">
          <li>info@zenfeed.com</li>
          <li>040 4507839</li>
          <li>Sahiwal, Punjab, Pakistan</li>
        </ul>
      </footer>
    </div>
  );
}

export default PublicShell;
