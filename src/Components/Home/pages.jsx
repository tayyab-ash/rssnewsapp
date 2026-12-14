import { useParams } from "react-router-dom";
import { Bookmark, Pin } from "lucide-react";
import ArticleList from "./ArticleList";
import FolderNav from "./FolderNav";
import useTitle from "../../ui/useTitle";
import { today } from "../../ui/time";
import { useArticles, useFolders, useSavedArticles, useSites } from "../../api/queries";

const NOT_FOLLOWING = {
  heading: "Choose what you read",
  text: "You do not follow any sites yet. Pick a few, and their new stories will be here.",
};

// /home: the last 24 hours from every followed site.
export function TodayPage() {
  const articles = useArticles({ following: "true", hours: 24 });
  const folders = useFolders();
  const followsAny = (folders.data || []).some((folder) => folder.sites.length);
  return (
    <ArticleList
      title="Today"
      subtitle={today()}
      articles={articles}
      end="You're caught up. That's everything from the last 24 hours."
      empty={
        followsAny
          ? {
              heading: "Nothing new yet",
              text: "The sites you follow have not published in the last 24 hours.",
              link: { to: "/home/all", text: "See all articles" },
            }
          : NOT_FOLLOWING
      }
    />
  );
}

// /home/all: everything from every followed site.
export function AllPage() {
  return (
    <ArticleList
      title="All articles"
      subtitle="Everything from the sites you follow, newest first."
      articles={useArticles({ following: "true" })}
      empty={NOT_FOLLOWING}
    />
  );
}

// /home/feed/:siteId: one site's articles.
export function SitePage() {
  const { siteId } = useParams();
  const sites = useSites();
  const articles = useArticles({ site: siteId });
  const site = sites.data && sites.data.find((s) => s.id === siteId);
  return (
    <ArticleList
      key={siteId}
      title={site ? site.title : "Site"}
      subtitle={site && site.description}
      articles={articles}
      empty={{ heading: "Nothing here", text: "This site has not published in the last 30 days." }}
    />
  );
}

// /home/folder/:folderId: articles from every site in one folder.
export function FolderPage() {
  const { folderId } = useParams();
  const folders = useFolders();
  const articles = useArticles({ folder: folderId });
  const folder = folders.data && folders.data.find((f) => f.id === folderId);
  const count = folder && folder.sites.length;
  return (
    <ArticleList
      key={folderId}
      title={folder ? folder.name : "Folder"}
      subtitle={folder && `${count} ${count === 1 ? "site" : "sites"}`}
      articles={articles}
      empty={{
        heading: "This folder is empty",
        text: "Follow a site and choose this folder to see its stories here.",
      }}
    />
  );
}

const TO_TODAY = { to: "/home", text: "Go to Today" };

export function PinsPage() {
  return (
    <ArticleList
      title="Pins"
      subtitle="Articles you want to keep."
      articles={useSavedArticles("pins")}
      icon={Pin}
      empty={{
        heading: "Nothing pinned yet",
        text: "Use the pin on any article to keep it here for as long as you like.",
        link: TO_TODAY,
      }}
    />
  );
}

export function ReadLaterPage() {
  return (
    <ArticleList
      title="Read later"
      subtitle="Articles you have not got to yet."
      articles={useSavedArticles("readlater")}
      icon={Bookmark}
      empty={{
        heading: "Your list is clear",
        text: "Use the bookmark on any article to save it for later.",
        link: TO_TODAY,
      }}
    />
  );
}

// /home/feeds: the sidebar's folders as a page, for phones.
export function FeedsPage() {
  useTitle("Your feeds");
  return (
    <>
      <h1 style={{ marginBottom: 20 }}>Your feeds</h1>
      <FolderNav />
    </>
  );
}
