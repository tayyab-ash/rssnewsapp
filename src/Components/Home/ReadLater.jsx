import ArticleList from "./ArticleList";
import { useSavedArticles } from "../../api/queries";

function ReadLater() {
  const articles = useSavedArticles("readlater");
  return (
    <ArticleList
      title="Read Later"
      subtitle="Articles Awaiting Your Attention."
      articles={articles}
      emptyText="Nothing saved yet. Use the bookmark icon on an article to read it later."
      emptyLink={{ to: "/home", text: "Go to Today" }}
    />
  );
}

export default ReadLater;
