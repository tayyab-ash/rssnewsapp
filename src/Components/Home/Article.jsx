import { useState } from "react";
import { Bookmark, Pin } from "lucide-react";
import styles from "./ArticleList.module.css";
import { ArticleLink } from "./recent";
import SiteIcon from "../../ui/SiteIcon";
import { fullDate, timeAgo } from "../../ui/time";
import { useSaveArticle } from "../../api/queries";

function SaveButton({ on, icon: Icon, list, onClick }) {
  const label = on ? `Remove from ${list}` : `Add to ${list}`;
  return (
    <button
      type="button"
      className="icon-button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon size={20} fill={on ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}

function Article({ article }) {
  const { description, imageUrl, publishedAt, site, pinned, readLater } = article;
  const save = useSaveArticle();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <li className={styles.article}>
      <div className={styles.text}>
        <p className={styles.source}>
          {site && (
            <>
              <SiteIcon site={site} />
              <span>{site.title}</span>
            </>
          )}
          <time dateTime={publishedAt} title={fullDate(publishedAt)}>
            {timeAgo(publishedAt)}
          </time>
        </p>
        <h2>
          <ArticleLink article={article} />
        </h2>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {imageUrl && !imageFailed && (
        <img src={imageUrl} alt="" loading="lazy" onError={() => setImageFailed(true)} />
      )}
      <div className={styles.actions}>
        <SaveButton
          on={Boolean(pinned)}
          icon={Pin}
          list="Pins"
          onClick={() => save.mutate({ article, changes: { pinned: !pinned } })}
        />
        <SaveButton
          on={Boolean(readLater)}
          icon={Bookmark}
          list="Read later"
          onClick={() => save.mutate({ article, changes: { readLater: !readLater } })}
        />
        {save.isError && (
          <p className="error" role="alert">
            {save.error.message}
          </p>
        )}
      </div>
    </li>
  );
}

export default Article;
