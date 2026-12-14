import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import styles from "./Search.module.css";

// The header's search box. On the results page it shows what was searched.
function SearchForm() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const onResults = pathname === "/home/search";
  const query = (onResults && params.get("q")) || "";
  return <Box key={query} query={query} autoFocus={onResults && !query} />;
}

function Box({ query, autoFocus }) {
  const [text, setText] = useState(query);
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (q) navigate(`/home/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <form className={styles.form} role="search" onSubmit={search}>
      <input
        type="search"
        className="input"
        aria-label="Search articles and sites"
        placeholder="Search articles and sites"
        maxLength={100}
        autoFocus={autoFocus}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="icon-button" aria-label="Search" title="Search">
        <Search size={18} aria-hidden="true" />
      </button>
    </form>
  );
}

export default SearchForm;
