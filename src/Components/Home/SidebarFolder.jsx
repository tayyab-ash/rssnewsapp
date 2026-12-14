import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styles from "./Sidebar.module.css";
import ConfirmDialog from "./ConfirmDialog";
import { useDeleteFolder, useRenameFolder, useUnfollowSite } from "../../api/queries";
import drpdown from "./images/down-arrow.png";

function IconButton({ label, icon, ...props }) {
  return (
    <button type="button" className={styles.iconButton} aria-label={label} title={label} {...props}>
      <i className={`fa-solid ${icon}`}></i>
    </button>
  );
}

// One folder in the sidebar: rename, delete, and the sites followed in it.
function SidebarFolder({ folder, collapsed, onToggle }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const rename = useRenameFolder();
  const remove = useDeleteFolder();
  const unfollow = useUnfollowSite();
  const [newName, setNewName] = useState(null); // null: not renaming
  const [confirming, setConfirming] = useState(false);

  const folderPath = `/home/folder/${folder.id}`;

  const stopRenaming = () => {
    setNewName(null);
    rename.reset();
  };

  const submitName = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name || name === folder.name) return stopRenaming();
    rename.mutate({ folderId: folder.id, name }, { onSuccess: stopRenaming });
  };

  const deleteFolder = () => {
    if (pathname === folderPath) navigate("/home");
    remove.mutate(folder.id);
  };

  const problem = rename.error || unfollow.error;

  return (
    <div>
      {confirming && (
        <ConfirmDialog
          question={
            folder.sites.length
              ? `Delete "${folder.name}" and unfollow the sites in it?`
              : `Delete "${folder.name}"?`
          }
          error={remove.error && remove.error.message}
          busy={remove.isPending}
          onYes={deleteFolder}
          onNo={() => {
            setConfirming(false);
            remove.reset();
          }}
        />
      )}
      <li>
        {newName === null ? (
          <>
            <div>
              <button
                type="button"
                className={styles.iconButton}
                aria-label={collapsed ? `Show sites in ${folder.name}` : `Hide sites in ${folder.name}`}
                aria-expanded={!collapsed}
                onClick={onToggle}
              >
                <img src={drpdown} alt="" />
              </button>
              <Link to={folderPath} className={pathname === folderPath ? styles.activeLink : ""}>
                {folder.name}
              </Link>
            </div>
            <div className={styles.actions}>
              <IconButton
                label={`Rename ${folder.name}`}
                icon="fa-pen"
                onClick={() => setNewName(folder.name)}
              />
              <IconButton
                label={`Delete ${folder.name}`}
                icon="fa-trash"
                onClick={() => setConfirming(true)}
              />
            </div>
          </>
        ) : (
          <form className={styles.renameForm} onSubmit={submitName}>
            <input
              aria-label="Folder name"
              value={newName}
              maxLength={50}
              autoFocus
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && stopRenaming()}
            />
            <IconButton label="Save name" icon="fa-check" type="submit" disabled={rename.isPending} />
            <IconButton label="Cancel" icon="fa-xmark" onClick={stopRenaming} />
          </form>
        )}
      </li>
      {problem && (
        <p className={`${styles.formError} ${styles.folderError}`} role="alert">
          {problem.message}
        </p>
      )}

      <ul className={`${styles.websitesList} ${collapsed ? styles.websitesHidden : ""}`}>
        {folder.sites.map((site) => (
          <li key={site.id}>
            <Link
              to={`/home/feed/${site.id}`}
              className={`${styles.siteLink} ${
                pathname === `/home/feed/${site.id}` ? styles.activeLink : ""
              }`}
            >
              <img src={site.iconUrl} alt="" width={20} />
              {site.title}
            </Link>
            <IconButton
              label={`Unfollow ${site.title}`}
              icon="fa-trash"
              disabled={unfollow.isPending}
              onClick={() => unfollow.mutate({ folderId: folder.id, siteId: site.id })}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SidebarFolder;
