import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import styles from "./Search.module.css";
import ArticleList from "./ArticleList";
import SiteList from "./Discover/SiteList";
import useTitle from "../../ui/useTitle";
import { useArticles, useSites } from "../../api/queries";

function Results({ query }) {
  const sites = useSites({ search: query });
  const articles = useArticles({ search: query });
  const hasSites = Boolean(sites.data && sites.data.length);
  return (
    <ArticleList
      title={`Results for “${query}”`}
      articles={articles}
      icon={Search}
      end="That's every match from the last 30 days."
      empty={{
        heading: "No articles match",
        text: "Every word has to be in the headline or description. Try fewer or shorter words.",
        link: { to: "/home/discover", text: "Browse sites by topic" },
      }}
    >
      {hasSites && (
        <section className={styles.sites} aria-labelledby="matching-sites">
          <h2 id="matching-sites" className={styles.heading}>
            Sites
          </h2>
          <SiteList sites={sites} />
        </section>
      )}
      {hasSites && <h2 className={styles.heading}>Articles</h2>}
    </ArticleList>
  );
}

// /home/search?q=
function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim().slice(0, 100);
  useTitle("Search");
  if (query) return <Results key={query} query={query} />;
  return (
    <>
      <h1>Search</h1>
      <p className="muted">Find articles from every site on ZenFeed, and sites to follow.</p>
    </>
  );
}

export default SearchPage;
