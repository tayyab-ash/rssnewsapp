import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { Bookmark, Clock, Folder } from "lucide-react";
import styles from "./Landing.module.css";
import SiteIcon from "../../ui/SiteIcon";
import useTitle from "../../ui/useTitle";
import { timeAgo } from "../../ui/time";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import { useCategories, useSites } from "../../api/queries";

// Sites offered in the demo, when the catalog has them. The first three start on.
const DEMO_SITES = ["Wired", "BBC Sport", "NPR Health", "TechCrunch", "Fortune", "ESPN Cricinfo"];

// A small working ZenFeed: switch sites on and off and the list follows.
function Demo({ sites }) {
  const named = DEMO_SITES.map((title) => sites.find((s) => s.title === title)).filter(Boolean);
  const offered = named.length ? named : sites.slice(0, 6);
  const [chosen, setChosen] = useState(() => new Set(offered.slice(0, 3).map((s) => s.id)));

  const toggle = (id) => {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  };

  const { articles, loading, failed } = useQueries({
    queries: offered
      .filter((site) => chosen.has(site.id))
      .map((site) => ({
        queryKey: ["demo", site.id],
        queryFn: () => api("/articles", { query: { site: site.id, limit: 5 } }).then((d) => d.articles),
        staleTime: 10 * 60 * 1000,
      })),
    combine: (results) => ({
      loading: results.some((r) => r.isPending),
      failed: results.length > 0 && results.every((r) => r.isError),
      articles: results
        .flatMap((r) => r.data || [])
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
        .slice(0, 5),
    }),
  });

  let list;
  if (!chosen.size) {
    list = <p className={styles.demoNote}>Pick a site to see its latest stories.</p>;
  } else if (failed) {
    list = <p className={styles.demoNote}>The latest stories did not load. Try again in a moment.</p>;
  } else if (!articles.length) {
    list = (
      <p className={styles.demoNote}>
        {loading ? "Loading the latest stories…" : "Nothing from these sites in the last 30 days."}
      </p>
    );
  } else {
    list = (
      <ul className={styles.stories}>
        {articles.map((article) => (
          <li key={article.id}>
            <SiteIcon site={article.site} />
            <div>
              <a href={article.link} target="_blank" rel="noopener noreferrer">
                {article.title}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <p className="muted">
                {article.site.title}, {timeAgo(article.publishedAt).toLowerCase()}
              </p>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className={styles.demo} aria-label="Try it">
      <fieldset>
        <legend>Try it: pick some sites</legend>
        <div className={styles.choices}>
          {offered.map((site) => (
            <label key={site.id}>
              <input
                type="checkbox"
                className="visually-hidden"
                checked={chosen.has(site.id)}
                onChange={() => toggle(site.id)}
              />
              <SiteIcon site={site} size={18} />
              {site.title}
            </label>
          ))}
        </div>
      </fieldset>
      {list}
    </section>
  );
}

// Every site in the catalog, by topic.
function Directory({ sites }) {
  const categories = useCategories();
  if (!categories.data || !categories.data.length) return null;
  return (
    <section className={styles.directory}>
      <h2>{sites.length} sites to start with</h2>
      <div className={styles.topics}>
        {categories.data.map((category) => (
          <div key={category.id}>
            <h3>{category.name}</h3>
            <ul>
              {sites
                .filter((site) => site.category === category.id)
                .map((site) => (
                  <li key={site.id}>
                    <SiteIcon site={site} size={18} />
                    {site.title}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

const FACTS = [
  {
    icon: Clock,
    title: "Newest first, then it ends",
    text: "Today shows the last 24 hours in the order things were published. When you reach the bottom, you are caught up.",
  },
  {
    icon: Folder,
    title: "Folders you name",
    text: "Group sites your way and read one folder at a time: cricket with breakfast, business at your desk.",
  },
  {
    icon: Bookmark,
    title: "Keep what is worth keeping",
    text: "Pin an article or save it for later. It stays in your account until you take it off.",
  },
];

function Landing() {
  const sites = useSites();
  const { isLoggedIn } = useAuth();
  const hasSites = Boolean(sites.data && sites.data.length);
  useTitle("");

  return (
    <>
      <div className={styles.hero}>
        <div className={styles.pitch}>
          <h1>Read the news you chose. Then get on with your day.</h1>
          <p>
            ZenFeed puts new stories from the sites you follow into one list. Nobody else decides
            what you see, and the list has an end.
          </p>
          <div className={styles.actions}>
            <Link to={isLoggedIn ? "/home" : "/signup"} className="button primary">
              {isLoggedIn ? "Open ZenFeed" : "Create account"}
            </Link>
            <Link to="/aboutus" className="button">
              How it works
            </Link>
          </div>
        </div>
        {hasSites ? <Demo sites={sites.data} /> : <div className={styles.demoSpace} />}
      </div>

      <section className={styles.facts} aria-label="What ZenFeed does">
        {FACTS.map(({ icon: Icon, title, text }) => (
          <div key={title}>
            <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
            <h2>{title}</h2>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>

      {hasSites && <Directory sites={sites.data} />}
    </>
  );
}

export default Landing;
