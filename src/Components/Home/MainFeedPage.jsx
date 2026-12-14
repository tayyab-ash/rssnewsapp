import { useContext } from "react";
import styles from "./TodayNews.module.css";
import NewsComponent from "./NewsComponent";
import userContext from "../../UserContext";


function MainFeedPage() {
  const { feedPageTitle, rssFeed } = useContext(userContext);
  
  
  return (
    <div>
      <div>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>{feedPageTitle[0]}</h2>
          <p>{feedPageTitle[1]}</p>
        </div>
        <hr className="mt-4 z-n1 position-relative" />

        <div>
          {rssFeed.map((element) => {
            return (
              <NewsComponent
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

export default MainFeedPage;
