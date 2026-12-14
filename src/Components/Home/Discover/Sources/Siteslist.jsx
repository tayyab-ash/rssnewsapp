import { useState } from "react";
import { useParams } from "react-router-dom";
import styles from "./Siteslist.module.css";
import { useCreateFolder, useFolders, useFollowSite, useSites } from "../../../../api/queries";

// Asks which folder to follow a site in, or makes a new folder for it.
function FollowPopup({ site, folders, onClose }) {
  const follow = useFollowSite();
  const createFolder = useCreateFolder();
  const [folderName, setFolderName] = useState("");
  const [message, setMessage] = useState(null);

  const followIn = (folder) =>
    follow.mutate(
      { folderId: folder.id, siteId: site.id },
      {
        onSuccess: () => setMessage({ ok: true, text: `Following ${site.title} in ${folder.name}.` }),
        onError: (error) => setMessage({ ok: false, text: error.message }),
      }
    );

  const createAndFollow = (e) => {
    e.preventDefault();
    createFolder.mutate(folderName, {
      onSuccess: (folder) => {
        setFolderName("");
        followIn(folder);
      },
      onError: (error) =>
        setMessage({ ok: false, text: error.fieldErrors().name || error.message }),
    });
  };

  const busy = follow.isPending || createFolder.isPending;

  return (
    <div className={styles.popupContainer} onClick={onClose}>
      <div className={styles.popup} onClick={(e) => e.stopPropagation()}>
        <p className={styles.popupTitle}>Follow {site.title} in</p>
        <ul>
          {folders.map((folder) => {
            const already = folder.sites.some((s) => s.id === site.id);
            return (
              <li
                key={folder.id}
                className={already ? styles.followed : ""}
                onClick={() => !already && !busy && followIn(folder)}
              >
                <span>{folder.name}</span>
                <i className={`fa-solid ${already ? "fa-check" : "fa-plus"}`}></i>
              </li>
            );
          })}
        </ul>
        <hr />
        <span>{folders.length ? "or create a new folder" : "Create a folder for it"}</span>
        <hr />
        <form onSubmit={createAndFollow}>
          <input
            id="name"
            name="name"
            type="text"
            value={folderName}
            maxLength={50}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Topic, type, etc"
          />
          <button type="submit" className={`${styles.createBtn}`} disabled={busy || !folderName.trim()}>
            Create New Folder
          </button>
        </form>
        {message && (
          <p className={message.ok ? styles.messageOk : styles.messageError}>{message.text}</p>
        )}
        <button className={`${styles.closeBtn}`} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

// Cards for a list of sites, each with a Follow button.
function SiteCards({ sites, emptyText }) {
  const folders = useFolders();
  const [followingSite, setFollowingSite] = useState(null);

  const followedIds = new Set((folders.data || []).flatMap((f) => f.sites.map((s) => s.id)));

  let list;
  if (sites.isPending) {
    list = <p>Loading...</p>;
  } else if (sites.isError) {
    list = <p>{sites.error.status === 404 ? "There is no such category." : sites.error.message}</p>;
  } else if (!sites.data.length) {
    list = <p>{emptyText}</p>;
  } else {
    list = sites.data.map((site) => (
      <div className={`${styles.siteCard} col-lg-8`} key={site.id}>
        <div className={`${styles.cardInner}`}>
          <div className={`${styles.siteTitlediv}`}>
            <div className={`${styles.siteImg}`}>
              <img src={site.iconUrl} alt="" width={50} />
            </div>
            <div className={`${styles.siteTitle}`}>
              <h5>{site.title}</h5>
              <span>{site.siteUrl}</span>
              <p>{site.description}</p>
            </div>
          </div>
          <div className={`${styles.followBtn}`}>
            <button onClick={() => setFollowingSite(site)} disabled={!folders.data}>
              {followedIds.has(site.id) ? "Following" : "Follow"}
            </button>
          </div>
        </div>
      </div>
    ));
  }

  return (
    <div>
      <div>
        {followingSite && folders.data && (
          <FollowPopup
            site={followingSite}
            folders={folders.data}
            onClose={() => setFollowingSite(null)}
          />
        )}
        <div className={`${styles.sitesContainer} row g-3`}>{list}</div>
      </div>
    </div>
  );
}

// /home/discover/sources/:categoryKey
export function CategorySites() {
  const { categoryKey } = useParams();
  const sites = useSites({ category: categoryKey });
  return <SiteCards sites={sites} emptyText="No sites in this category yet." />;
}

// /home/discover/search?q=
export function SearchSites({ query }) {
  const sites = useSites({ search: query });
  return <SiteCards sites={sites} emptyText={`No sites match "${query}".`} />;
}
