import ArticleList from "./ArticleList";
import { useSavedArticles } from "../../api/queries";

function Pins() {
  const articles = useSavedArticles("pins");
  return (
    <ArticleList
      title="Your Pins"
      subtitle="Your Favorites at Your Fingertips."
      articles={articles}
      emptyText="Nothing pinned yet. Use the pin icon on an article to keep it here."
      emptyLink={{ to: "/home", text: "Go to Today" }}
    />
  );
}

export default Pins;
