import ArticleList from "./ArticleList";

const FOLLOWING = { following: "true" };

function TodayNews() {
  return (
    <ArticleList
      title="Today"
      subtitle="Your daily dose of Insights."
      filter={FOLLOWING}
      emptyText="Follow your favourite feeds to get started. Articles from every feed you follow will be here."
    />
  );
}

export default TodayNews;
