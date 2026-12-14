import { useParams } from "react-router-dom";
import ArticleList from "./ArticleList";
import { useArticles, useFolders, useSites } from "../../api/queries";

// /home/feed/:siteId: one site's articles.
export function FeedPage() {
  const { siteId } = useParams();
  const sites = useSites();
  const articles = useArticles({ site: siteId });
  const site = sites.data && sites.data.find((s) => s.id === siteId);
  return (
    <ArticleList
      key={siteId}
      title={site ? site.title : sites.isPending ? "" : "Feed"}
      subtitle={site ? site.description : ""}
      articles={articles}
      emptyText="This feed has no articles from the last 30 days."
    />
  );
}

// /home/folder/:folderId: articles from every site in one folder.
export function FolderPage() {
  const { folderId } = useParams();
  const folders = useFolders();
  const articles = useArticles({ folder: folderId });
  const folder = folders.data && folders.data.find((f) => f.id === folderId);
  return (
    <ArticleList
      key={folderId}
      title={folder ? folder.name : folders.isPending ? "" : "Folder"}
      subtitle={folder ? `${folder.sites.length} ${folder.sites.length === 1 ? "feed" : "feeds"}` : ""}
      articles={articles}
      emptyText="Nothing here yet. Follow a site in this folder to see its articles."
    />
  );
}
