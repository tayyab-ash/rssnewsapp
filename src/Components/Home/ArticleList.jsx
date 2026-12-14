import { Link } from "react-router-dom";
import styles from "./TodayNews.module.css";
import NewsComponent from "./NewsComponent";
import personalize from "./images/Personalization-rafiki.png";
import { useArticles } from "../../api/queries";

// A page heading and a list of articles, loaded 20 at a time.
function ArticleList({ title, subtitle, filter, emptyText }) {
  const articles = useArticles(filter);
  const items = articles.data ? articles.data.pages.flatMap((page) => page.articles) : [];

  let body;
  if (articles.isPending) {
    body = <p className={styles.status}>Loading articles…</p>;
  } else if (articles.isError) {
    body = (
      <div className={styles.news}>
        <p>{articles.error.message}</p>
        <button onClick={() => articles.refetch()}>Try again</button>
      </div>
    );
  } else if (!items.length) {
    body = (
      <div className={styles.news}>
        <img src={personalize} alt="" />
        <p>{emptyText}</p>
        <Link to="/home/discover">
          <button>Discover feeds</button>
        </Link>
      </div>
    );
  } else {
    body = (
      <>
        {items.map((article) => (
          <NewsComponent key={article.id} article={article} />
        ))}
        {articles.hasNextPage && (
          <div className={styles.news}>
            <button onClick={() => articles.fetchNextPage()} disabled={articles.isFetchingNextPage}>
              {articles.isFetchingNextPage ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
        {articles.isFetchNextPageError && (
          <p className={styles.status}>{articles.error.message}</p>
        )}
      </>
    );
  }

  return (
    <div>
      <div>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <hr className="mt-4 z-n1 position-relative" />
        <div>{body}</div>
      </div>
    </div>
  );
}

export default ArticleList;
