import { Link, Route, Routes, useParams } from "react-router-dom";
import styles from "./Discover.module.css";
import SiteList from "./SiteList";
import useTitle from "../../../ui/useTitle";
import { useCategories, useSites } from "../../../api/queries";

function Categories() {
  const categories = useCategories();
  if (categories.isPending) return <p role="status">Loading topics…</p>;
  if (categories.isError) return <p role="alert">{categories.error.message}</p>;
  return (
    <ul className={styles.categories}>
      {categories.data.map((category) => (
        <li key={category.id}>
          <Link to={`/home/discover/sources/${category.key}`}>
            <img src={category.imageUrl} alt="" />
            <span>{category.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CategorySites() {
  const { categoryKey } = useParams();
  const categories = useCategories();
  const sites = useSites({ category: categoryKey });
  const category = (categories.data || []).find((c) => c.key === categoryKey);
  return (
    <>
      <p className={styles.back}>
        <Link to="/home/discover">All topics</Link>
      </p>
      <h2 className={styles.heading}>{category ? category.name : "Sites"}</h2>
      <SiteList sites={sites} emptyText="No sites in this topic yet." />
    </>
  );
}

function Discover() {
  useTitle("Discover");
  return (
    <>
      <h1>Discover</h1>
      <p className={`muted ${styles.intro}`}>Find sites to follow, by topic.</p>
      <Routes>
        <Route index element={<Categories />} />
        <Route path="sources/:categoryKey" element={<CategorySites />} />
      </Routes>
    </>
  );
}

export default Discover;
