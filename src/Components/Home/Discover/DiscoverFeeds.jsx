import { useContext } from "react";
import styles from "./DiscoverFeeds.module.css";
import { Link } from "react-router-dom";
import userContext from "../../../UserContext";

function DiscoverFeeds() {



  const {categories, setCurrentKey} = useContext(userContext);

  return (
    <div>
      <div className={`${styles.catagories} row`}>
        <div className={`${styles.headingText}`}>
        <h4>International</h4>
        <hr />
        </div>
        {categories && categories.length > 0 ? (
          categories.map((element) => {
            return (
              <div
                className={`${styles.card} col-lg-3`}
                key={element._id}
              >
                <Link onClick={()=>setCurrentKey(element.key)} to={`/home/discover/sources/${element.key}`} className={`${styles.imageContainer}`}>
                  <div className="img-wrap">
                    <img src={element.catImgUrl} alt="" className="img-fluid" />
                  </div>
                  <span className={`${styles.centeredText}`}>
                    {element.catName}{" "}
                  </span>
                </Link>
              </div>
            );
          })
        ) : (
          <p>Loading...</p>
        )}
      </div>
    </div>
  );
}

export default DiscoverFeeds;
