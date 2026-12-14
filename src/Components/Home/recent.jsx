import { useSyncExternalStore } from "react";
import { useAuth } from "../../auth/AuthContext";

// Articles this person opened on this device, last one first. Kept in
// localStorage, with a list per account so people sharing a computer do not
// see each other's.
const LIMIT = 20;
const CHANGED = "zenfeed:recent-changed";
const EMPTY = [];
const keyFor = (userId) => `recent:${userId}`;

// React needs the same array back while nothing changed, so the last parsed
// list is remembered.
let cache = { raw: null, list: EMPTY };
const read = (userId) => {
  const raw = userId ? localStorage.getItem(keyFor(userId)) : null;
  if (raw !== cache.raw) {
    let list = EMPTY;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      // Unreadable data counts as an empty list.
    }
    cache = { raw, list };
  }
  return cache.list;
};

const write = (userId, list) => {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(list));
  } catch {
    // Storage is full or blocked. Opening the article matters more.
  }
  window.dispatchEvent(new Event(CHANGED));
};

// "storage" keeps other open tabs in step.
const subscribe = (onChange) => {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
};

export const useRecent = () => {
  const { user } = useAuth();
  const userId = user && user.id;
  return {
    recent: useSyncExternalStore(subscribe, () => read(userId)),
    clear: () => write(userId, []),
    visit: ({ id, title, link, site }) => {
      if (!userId) return;
      const entry = {
        id,
        title,
        link,
        site: site && { title: site.title, iconUrl: site.iconUrl },
        visitedAt: new Date().toISOString(),
      };
      write(userId, [entry, ...read(userId).filter((a) => a.id !== id)].slice(0, LIMIT));
    },
  };
};

// A headline that opens the article in a new tab and remembers the visit.
export function ArticleLink({ article }) {
  const { visit } = useRecent();
  return (
    <a
      href={article.link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => visit(article)}
      onAuxClick={(e) => e.button === 1 && visit(article)}
    >
      {article.title}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
