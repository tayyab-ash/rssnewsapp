import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Bookmark,
  CircleUser,
  Compass,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Search,
  Sun,
} from "lucide-react";
import styles from "./AppShell.module.css";
import FolderNav from "./FolderNav";
import RightPanel from "./RightPanel";
import SearchForm from "./SearchForm";
import Logo from "../../ui/Logo";
import useMediaQuery from "../../ui/useMediaQuery";
import { ThemeToggle } from "../../theme/theme";

const PAGES = [
  { to: "/home", label: "Today", icon: Sun, end: true },
  { to: "/home/discover", label: "Discover", icon: Compass },
];
// On wide screens these two are in the right panel instead.
const SAVED_PAGES = [
  { to: "/home/readlater", label: "Read later", icon: Bookmark },
  { to: "/home/pins", label: "Pins", icon: Pin },
];


function NavItem({ to, label, icon: Icon, end, className }) {
  return (
    <NavLink to={to} end={end} className={className} title={label}>
      <Icon size={20} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  );
}

// The frame around every signed-in page: a header with search, a sidebar, and a
// right panel when there is room. Phones get a tab bar instead of the sidebar,
// and open search from an icon.
function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebarCollapsed") === "true");
  const hasPanel = useMediaQuery("(min-width: 1200px)");
  const searching = useLocation().pathname === "/home/search";
  const toggleSidebar = () => {
    localStorage.setItem("sidebarCollapsed", String(!collapsed));
    setCollapsed(!collapsed);
  };
  const collapseLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <div className={`${styles.shell} ${collapsed ? styles.collapsed : ""} ${
        hasPanel ? styles.withPanel : ""
      }`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className={styles.topBar}>
        <Link to="/home" className={styles.phoneOnly}>
          <Logo width={104} />
        </Link>
        <div className={`${styles.search} ${searching ? styles.searching : ""}`}>
          <SearchForm />
        </div>
        <div className={styles.tools}>
          <Link to="/home/search" className={`icon-button ${styles.phoneOnly}`} aria-label="Search">
            <Search size={20} aria-hidden="true" />
          </Link>
          <ThemeToggle />
          <Link to="/home/user" className={`icon-button ${styles.phoneOnly}`} aria-label="Profile">
            <CircleUser size={22} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <aside aria-label="Sidebar" className={styles.sidebar}>
        <Link to="/home" className={styles.logo}>
          <Logo />
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          {(hasPanel ? PAGES : [...PAGES, ...SAVED_PAGES]).map((page) => (
            <NavItem key={page.to} {...page} className={styles.navItem} />
          ))}
        </nav>
        <section className={styles.feeds} aria-labelledby="your-feeds">
          <h2 id="your-feeds">Your feeds</h2>
          <FolderNav />
        </section>
        <div className={styles.sidebarFoot}>
          <NavItem to="/home/user" label="Profile" icon={CircleUser} className={styles.navItem} />
          <button
            type="button"
            className="icon-button"
            aria-label={collapseLabel}
            title={collapseLabel}
            onClick={toggleSidebar}
          >
            <CollapseIcon size={20} aria-hidden="true" />
          </button>
        </div>
      </aside>

      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>

      {hasPanel && <RightPanel />}

      <nav aria-label="Tabs" className={styles.tabs}>
        {[...PAGES, ...SAVED_PAGES].map((page) => (
          <NavItem key={page.to} {...page} className={styles.tab} />
        ))}
        <NavItem to="/home/feeds" label="Feeds" icon={Layers} className={styles.tab} />
      </nav>
    </div>
  );
}

export default AppShell;
