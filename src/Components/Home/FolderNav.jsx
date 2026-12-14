import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Check, ChevronDown, FolderPlus, Layers, Pencil, Trash2, X } from "lucide-react";
import styles from "./FolderNav.module.css";
import SiteIcon from "../../ui/SiteIcon";
import { ConfirmModal } from "../../ui/Modal";
import {
  useCreateFolder,
  useDeleteFolder,
  useFolders,
  useRenameFolder,
  useUnfollowSite,
} from "../../api/queries";

function IconButton({ label, icon: Icon, ...props }) {
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} {...props}>
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}

// A one-field form for naming a folder, used to create and to rename.
function NameForm({ label, initial = "", error, busy, onSubmit, onCancel }) {
  const [name, setName] = useState(initial);
  return (
    <form
      className={styles.nameForm}
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSubmit(name.trim());
      }}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <div className={styles.nameRow}>
        <input
          className="input"
          aria-label={label}
          placeholder="Folder name"
          value={name}
          maxLength={50}
          autoFocus
          onChange={(e) => setName(e.target.value)}
        />
        <IconButton label="Save name" icon={Check} type="submit" disabled={busy || !name.trim()} />
        <IconButton label="Cancel" icon={X} onClick={onCancel} />
      </div>
      {error && (
        <p className="error" role="alert">
          {error.fieldErrors().name || error.message}
        </p>
      )}
    </form>
  );
}

function Folder({ folder, open, onToggle }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const rename = useRenameFolder();
  const remove = useDeleteFolder();
  const unfollow = useUnfollowSite();
  const [renaming, setRenaming] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const path = `/home/folder/${folder.id}`;

  const stopRenaming = () => {
    setRenaming(false);
    rename.reset();
  };

  return (
    <li>
      {renaming ? (
        <NameForm
          label="Folder name"
          initial={folder.name}
          error={rename.error}
          busy={rename.isPending}
          onSubmit={(name) =>
            name === folder.name
              ? stopRenaming()
              : rename.mutate({ folderId: folder.id, name }, { onSuccess: stopRenaming })
          }
          onCancel={stopRenaming}
        />
      ) : (
        <div className={styles.row}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-label={`Sites in ${folder.name}`}
            onClick={onToggle}
          >
            <ChevronDown size={18} aria-hidden="true" />
          </button>
          <NavLink to={path} className={styles.link}>
            <span>{folder.name}</span>
          </NavLink>
          <div className={styles.actions}>
            <IconButton label={`Rename ${folder.name}`} icon={Pencil} onClick={() => setRenaming(true)} />
            <IconButton label={`Delete ${folder.name}`} icon={Trash2} onClick={() => setConfirming(true)} />
          </div>
        </div>
      )}

      {open && folder.sites.length > 0 && (
        <ul className={styles.sites}>
          {folder.sites.map((site) => (
            <li key={site.id} className={styles.row}>
              <NavLink to={`/home/feed/${site.id}`} className={styles.link}>
                <SiteIcon site={site} size={18} />
                <span>{site.title}</span>
              </NavLink>
              <div className={styles.actions}>
                <IconButton
                  label={`Unfollow ${site.title}`}
                  icon={X}
                  disabled={unfollow.isPending}
                  onClick={() => unfollow.mutate({ folderId: folder.id, siteId: site.id })}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      {unfollow.error && (
        <p className={`error ${styles.problem}`} role="alert">
          {unfollow.error.message}
        </p>
      )}

      {confirming && (
        <ConfirmModal
          title={`Delete ${folder.name}?`}
          text={folder.sites.length ? "You will also unfollow the sites in this folder." : undefined}
          action="Delete folder"
          error={remove.error && remove.error.message}
          busy={remove.isPending}
          onClose={() => {
            setConfirming(false);
            remove.reset();
          }}
          onConfirm={() => {
            if (pathname === path) navigate("/home");
            remove.mutate(folder.id);
          }}
        />
      )}
    </li>
  );
}

// All articles, every folder with its sites, and "New folder". Shown in the
// sidebar, and as its own page on phones.
function FolderNav() {
  const folders = useFolders();
  const create = useCreateFolder();
  const [creating, setCreating] = useState(false);
  const [closed, setClosed] = useState(() => JSON.parse(localStorage.getItem("closedFolders")) || {});

  const toggle = (id) => {
    const next = { ...closed, [id]: !closed[id] };
    localStorage.setItem("closedFolders", JSON.stringify(next));
    setClosed(next);
  };

  const stopCreating = () => {
    setCreating(false);
    create.reset();
  };

  return (
    <div className={styles.folders}>
      <NavLink to="/home/all" className={styles.link}>
        <Layers size={18} aria-hidden="true" />
        <span>All articles</span>
      </NavLink>
      {folders.isError && (
        <p className={`error ${styles.problem}`} role="alert">
          {folders.error.message}
        </p>
      )}
      <ul>
        {(folders.data || []).map((folder) => (
          <Folder
            key={folder.id}
            folder={folder}
            open={!closed[folder.id]}
            onToggle={() => toggle(folder.id)}
          />
        ))}
      </ul>
      {creating ? (
        <NameForm
          label="New folder name"
          error={create.error}
          busy={create.isPending}
          onSubmit={(name) => create.mutate(name, { onSuccess: stopCreating })}
          onCancel={stopCreating}
        />
      ) : (
        <button type="button" className={styles.newFolder} onClick={() => setCreating(true)}>
          <FolderPlus size={18} aria-hidden="true" />
          New folder
        </button>
      )}
    </div>
  );
}

export default FolderNav;
