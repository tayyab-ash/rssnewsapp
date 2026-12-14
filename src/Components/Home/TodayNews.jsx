import { useContext } from "react";
import styles from "./TodayNews.module.css";
import NewsComponent from "./NewsComponent";
import userContext from "../../UserContext";

function TodayNews() {
  const { articles } = useContext(userContext);

  return (
    <div>
      <div>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>Today</h2>
          <p>Your daily dose of Insights.</p>
        </div>
        <hr className="mt-4 z-n1 position-relative" />

        <div>
          {articles.map((element) => {
            return (
              <NewsComponent
                key={element._id}
                title={element.title}
                description={element.description}
                imageUrl={element.cover_image}
                newsUrl={element.link}
                pubDate={element.publish_date}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default TodayNews;
