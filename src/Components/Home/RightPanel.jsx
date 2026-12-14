import { Link, useLocation } from "react-router-dom";
import { Bookmark, History, Pin, X } from "lucide-react";
import styles from "./RightPanel.module.css";
import SiteIcon from "../../ui/SiteIcon";
import { timeAgo } from "../../ui/time";
import { ArticleLink, useRecent } from "./recent";
import { useSaveArticle, useSavedArticles } from "../../api/queries";

const SHOWN = 5;

function Section({ id, title, icon: Icon, action, children }) {
  return (
    <section aria-labelledby={id}>
      <div className={styles.head}>
        <Icon size={18} aria-hidden="true" />
        <h2 id={id}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Row({ article, time, onRemove, removeLabel }) {
  return (
    <li className={styles.row}>
      {article.site && <SiteIcon site={article.site} size={18} />}
      <div>
        <ArticleLink article={article} />
        <p className="muted">
          {article.site && <span>{article.site.title}</span>}
          <span>{timeAgo(time)}</span>
        </p>
      </div>
      {onRemove && (
        <button
          type="button"
          className="icon-button"
          aria-label={`${removeLabel}: ${article.title}`}
          title={removeLabel}
          onClick={onRemove}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

// The newest few of a saved list. `flag` is the article field that says it is
// still on the list, so a removed one disappears at once.
function SavedSection({ list, flag, title, icon, to, emptyText }) {
  const saved = useSavedArticles(list);
  const save = useSaveArticle();
  const articles = (saved.data ? saved.data.pages[0].articles : []).filter((a) => a[flag]);

  let body = null;
  if (saved.isError && !saved.data) body = <p className="muted">{saved.error.message}</p>;
  else if (saved.data && !articles.length) body = <p className="muted">{emptyText}</p>;

  return (
    <Section
      id={`panel-${list}`}
      title={title}
      icon={icon}
      action={
        articles.length > 0 && (
          <Link to={to} aria-label={`See all in ${title}`}>
            See all
          </Link>
        )
      }
    >
      {body}
      <ul>
        {articles.slice(0, SHOWN).map((article) => (
          <Row
            key={article.id}
            article={article}
            time={article.publishedAt}
            removeLabel={`Remove from ${title}`}
            onRemove={() => save.mutate({ article, changes: { [flag]: false } })}
          />
        ))}
      </ul>
      {save.isError && (
        <p className="error" role="alert">
          {save.error.message}
        </p>
      )}
    </Section>
  );
}

// Read later, Pins and recently visited articles, beside the page on wide
// screens. A list is left out on its own page, where it would show twice.
function RightPanel() {
  const { pathname } = useLocation();
  const { recent, clear } = useRecent();

  return (
    <aside className={styles.panel} aria-label="Your articles">
      {pathname !== "/home/readlater" && (
        <SavedSection
          list="readlater"
          flag="readLater"
          title="Read later"
          icon={Bookmark}
          to="/home/readlater"
          emptyText="Use the bookmark on an article to save it here."
        />
      )}
      {pathname !== "/home/pins" && (
        <SavedSection
          list="pins"
          flag="pinned"
          title="Pins"
          icon={Pin}
          to="/home/pins"
          emptyText="Use the pin on an article to keep it here."
        />
      )}
      <Section
        id="panel-recent"
        title="Recently visited"
        icon={History}
        action={
          recent.length > 0 && (
            <button type="button" onClick={clear} aria-label="Clear recently visited">
              Clear
            </button>
          )
        }
      >
        {!recent.length && <p className="muted">Articles you open will be listed here.</p>}
        <ul>
          {recent.slice(0, SHOWN).map((article) => (
            <Row key={article.id} article={article} time={article.visitedAt} />
          ))}
        </ul>
      </Section>
    </aside>
  );
}

export default RightPanel;
