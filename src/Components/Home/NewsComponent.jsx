import styles from "./NewsComponent.module.css";
import pins from "./images/Pins.png";
import Readlater from "./images/Read later.png";
import moment from "moment";

const PLACEHOLDER_IMAGE = "https://i.ibb.co/zXk0dXC/News-APP-2.png";
const DESCRIPTION_WORDS = 20;

const truncate = (text) => {
  const words = text.split(" ");
  return words.slice(0, DESCRIPTION_WORDS).join(" ") + (words.length > DESCRIPTION_WORDS ? "..." : "");
};

function NewsComponent({ article }) {
  const { title, description, link, imageUrl, publishedAt, site } = article;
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
                <img src={pins} alt="pins" className="mx-2" />
                <img src={Readlater} alt="readlater" />
              </div>
            </div>
            <p>
              {site ? `${site.title} · ` : ""}
              {moment(publishedAt).format("MM/DD/YYYY")}
            </p>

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
