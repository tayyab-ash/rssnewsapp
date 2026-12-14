import styles from "./NewsComponent.module.css";
import pins from "./images/Pins.png";
import pinsActive from "./images/Pins2.png";
import Readlater from "./images/Read later.png";
import ReadlaterActive from "./images/Read later2.png";
import moment from "moment";
import { useSaveArticle } from "../../api/queries";

const PLACEHOLDER_IMAGE = "https://i.ibb.co/zXk0dXC/News-APP-2.png";
const DESCRIPTION_WORDS = 20;

const truncate = (text) => {
  const words = text.split(" ");
  return words.slice(0, DESCRIPTION_WORDS).join(" ") + (words.length > DESCRIPTION_WORDS ? "..." : "");
};

function NewsComponent({ article }) {
  const { title, description, link, imageUrl, publishedAt, site, pinned, readLater } = article;
  const save = useSaveArticle();
  return (
    <div>
      <div>
        <div className={`${styles.mainNewsComponent}`}>
          <div className={`${styles.imgSection}`}>
            <a href={link} target="_blank" rel="noopener noreferrer">
              <img src={imageUrl || PLACEHOLDER_IMAGE} alt="" />
            </a>
          </div>
          <div className={`${styles.newsDescription}`}>
            <div className={`${styles.headingIcons}`}>
              <h3>
                <a href={link} target="_blank" rel="noopener noreferrer">
                  {title}
                </a>
              </h3>

              <div className={`${styles.Icons}`}>
                <button
                  type="button"
                  className="mx-2"
                  aria-label={pinned ? "Remove from Pins" : "Add to Pins"}
                  title={pinned ? "Remove from Pins" : "Add to Pins"}
                  onClick={() => save.mutate({ article, changes: { pinned: !pinned } })}
                >
                  <img src={pinned ? pinsActive : pins} alt="" />
                </button>
                <button
                  type="button"
                  aria-label={readLater ? "Remove from Read Later" : "Add to Read Later"}
                  title={readLater ? "Remove from Read Later" : "Add to Read Later"}
                  onClick={() => save.mutate({ article, changes: { readLater: !readLater } })}
                >
                  <img src={readLater ? ReadlaterActive : Readlater} alt="" />
                </button>
              </div>
            </div>
            <p>
              {site ? `${site.title} · ` : ""}
              {moment(publishedAt).format("MM/DD/YYYY")}
            </p>

            {save.isError && <p role="alert">{save.error.message}</p>}

            <p>
              {description
                ? truncate(description)
                : "The Description for this news is not available, forward to the original source for full information."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewsComponent;
