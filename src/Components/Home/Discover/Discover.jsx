import { useState } from "react";
import { Route, Routes, useNavigate, useSearchParams } from "react-router-dom";
import styles from "../../../App.module.css";
import DiscoverFeeds from "./DiscoverFeeds";
import { CategorySites, SearchSites } from "./Sources/Siteslist";

function SearchForm({ query }) {
  const [text, setText] = useState(query);
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const q = text.trim();
    navigate(q ? `/home/discover/search?q=${encodeURIComponent(q)}` : "/home/discover");
  };

  return (
    <form className={`${styles.feedSearch}`} role="search" onSubmit={search}>
      <input
        type="search"
        aria-label="Search sites"
        placeholder="Search by name or topic"
        maxLength={100}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}

function Discover() {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  return (
    <div>
      <div className={`${styles.discoverPg}`}>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>Discover</h2>
          <h4>Follow your favourite websites</h4>
        </div>
        <SearchForm key={query} query={query} />
        <Routes>
          <Route index element={<DiscoverFeeds />} />
          <Route path="search" element={<SearchSites query={query} />} />
          <Route path="sources/:categoryKey" element={<CategorySites />} />
        </Routes>
      </div>
    </div>
  );
}

export default Discover;
