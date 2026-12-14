import styles from "./DiscoverFeeds.module.css";
import { Link } from "react-router-dom";
import { useCategories } from "../../../api/queries";

function DiscoverFeeds() {
  const categories = useCategories();

  let cards;
  if (categories.isPending) {
    cards = <p>Loading...</p>;
  } else if (categories.isError) {
    cards = <p>{categories.error.message}</p>;
  } else {
    cards = categories.data.map((category) => (
      <div className={`${styles.card} col-lg-3`} key={category.id}>
        <Link to={`/home/discover/sources/${category.key}`} className={`${styles.imageContainer}`}>
          <div className="img-wrap">
            <img src={category.imageUrl} alt="" className="img-fluid" />
          </div>
          <span className={`${styles.centeredText}`}>{category.name} </span>
        </Link>
      </div>
    ));
  }

  return (
    <div>
      <div className={`${styles.catagories} row`}>
        <div className={`${styles.headingText}`}>
          <h4>International</h4>
          <hr />
        </div>
        {cards}
      </div>
    </div>
  );
}

export default DiscoverFeeds;
