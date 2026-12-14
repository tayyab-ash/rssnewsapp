import { Link } from "react-router-dom";
import { CircleCheck, Newspaper } from "lucide-react";
import styles from "./ArticleList.module.css";
import Article from "./Article";
import useTitle from "../../ui/useTitle";

const DISCOVER = { to: "/home/discover", text: "Find sites to follow" };

// A page heading and a list of articles, loaded 20 at a time. `articles` comes
// from useArticles or useSavedArticles. Children go between heading and list.
function ArticleList({
  title,
  subtitle,
  articles,
  empty,
  end = "That's everything.",
  icon: EmptyIcon = Newspaper,
  children,
}) {
  useTitle(title);
  const items = articles.data ? articles.data.pages.flatMap((page) => page.articles) : [];
  const { heading, text, link = DISCOVER } = empty;

  let body;
  if (articles.isPending) {
    body = (
      <p className="muted" role="status">
        Loading articles…
      </p>
    );
  } else if (articles.isError && !items.length) {
    body = (
      <div className={styles.message}>
        <h2>The articles did not load</h2>
        <p role="alert">{articles.error.message}</p>
        <button type="button" className="button" onClick={() => articles.refetch()}>
          Try again
        </button>
      </div>
    );
  } else if (!items.length) {
    body = (
      <div className={styles.message}>
        <EmptyIcon size={32} strokeWidth={1.5} aria-hidden="true" />
        <h2>{heading}</h2>
        <p>{text}</p>
        <Link to={link.to} className="button primary">
          {link.text}
        </Link>
      </div>
    );
  } else {
    body = (
      <>
        <ul className={styles.list}>
          {items.map((article) => (
            <Article key={article.id} article={article} />
          ))}
        </ul>
        {articles.hasNextPage ? (
          <div className={styles.more}>
            <button
              type="button"
              className="button"
              onClick={() => articles.fetchNextPage()}
              disabled={articles.isFetchingNextPage}
            >
              {articles.isFetchingNextPage ? "Loading…" : "Load more"}
            </button>
            {articles.isFetchNextPageError && (
              <p className="error" role="alert">
                {articles.error.message}
              </p>
            )}
          </div>
        ) : (
          <p className={styles.end}>
            <CircleCheck size={22} aria-hidden="true" />
            {end}
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <div className={styles.head}>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {children}
      {body}
    </>
  );
}

export default ArticleList;
