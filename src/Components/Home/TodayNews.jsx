import ArticleList from "./ArticleList";
import { useArticles, useFolders } from "../../api/queries";

const NOT_FOLLOWING =
  "Follow your favourite feeds to get started. Articles from every feed you follow will be here.";

// /home: the last 24 hours from every followed site.
function TodayNews() {
  const articles = useArticles({ following: "true", hours: 24 });
  const folders = useFolders();
  const followsAny = (folders.data || []).some((folder) => folder.sites.length);
  return (
    <ArticleList
      title="Today"
      subtitle="Your daily dose of Insights."
      articles={articles}
      emptyText={followsAny ? "Nothing new in the last 24 hours." : NOT_FOLLOWING}
      emptyLink={followsAny ? { to: "/home/all", text: "See all articles" } : undefined}
    />
  );
}

// /home/all: everything from every followed site.
export function AllNews() {
  const articles = useArticles({ following: "true" });
  return (
    <ArticleList
      title="All"
      subtitle="Every article from the feeds you follow."
      articles={articles}
      emptyText={NOT_FOLLOWING}
    />
  );
}

export default TodayNews;
