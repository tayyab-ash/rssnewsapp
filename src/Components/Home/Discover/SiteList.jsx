import { useState } from "react";
import { Check, Plus } from "lucide-react";
import styles from "./Discover.module.css";
import Modal from "../../../ui/Modal";
import SiteIcon from "../../../ui/SiteIcon";
import Field from "../../../ui/Field";
import {
  useCreateFolder,
  useFolders,
  useFollowSite,
  useUnfollowSite,
} from "../../../api/queries";

// Chooses the folders a site is followed in, or makes a new one for it.
function FollowModal({ site, folders, onClose }) {
  const follow = useFollowSite();
  const unfollow = useUnfollowSite();
  const create = useCreateFolder();
  const [name, setName] = useState("");
  const [message, setMessage] = useState(null);
  const busy = follow.isPending || unfollow.isPending || create.isPending;

  const change = (mutation, folder, text) =>
    mutation.mutate(
      { folderId: folder.id, siteId: site.id },
      {
        onSuccess: () => setMessage({ ok: true, text }),
        onError: (error) => setMessage({ ok: false, text: error.message }),
      }
    );
  const followIn = (folder) => change(follow, folder, `Following ${site.title} in ${folder.name}.`);
  const unfollowIn = (folder) => change(unfollow, folder, `Removed ${site.title} from ${folder.name}.`);

  const createAndFollow = (e) => {
    e.preventDefault();
    setMessage(null);
    create.mutate(name.trim(), {
      onSuccess: (folder) => {
        setName("");
        followIn(folder);
      },
    });
  };

  return (
    <Modal title={`Follow ${site.title}`} onClose={onClose}>
      {folders.length > 0 && (
        <ul className={styles.folderChoices} aria-label="Folders">
          {folders.map((folder) => {
            const inFolder = folder.sites.some((s) => s.id === site.id);
            const Icon = inFolder ? Check : Plus;
            return (
              <li key={folder.id}>
                <button
                  type="button"
                  aria-pressed={inFolder}
                  disabled={busy}
                  onClick={() => (inFolder ? unfollowIn(folder) : followIn(folder))}
                >
                  <span>{folder.name}</span>
                  <Icon size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form className="form" style={{ gap: 12 }} onSubmit={createAndFollow}>
        <Field
          id="newFolder"
          label={folders.length ? "Or follow it in a new folder" : "Name a folder for it"}
          value={name}
          maxLength={50}
          placeholder="Morning reading"
          onChange={(e) => setName(e.target.value)}
          error={create.error && (create.error.fieldErrors().name || create.error.message)}
        />
        <button type="submit" className="button primary" disabled={busy || !name.trim()}>
          Create folder and follow
        </button>
      </form>
      <p role="status" className={message && (message.ok ? "success" : "error")}>
        {message && message.ok && <Check size={18} aria-hidden="true" />}
        {message && message.text}
      </p>
    </Modal>
  );
}

// Sites with a Follow button each.
function SiteList({ sites, emptyText }) {
  const folders = useFolders();
  const [selected, setSelected] = useState(null);
  const followed = new Set((folders.data || []).flatMap((f) => f.sites.map((s) => s.id)));

  if (sites.isPending) return <p role="status">Loading sites…</p>;
  if (sites.isError) {
    return (
      <p role="alert">{sites.error.status === 404 ? "There is no such topic." : sites.error.message}</p>
    );
  }
  if (!sites.data.length) return <p>{emptyText}</p>;

  return (
    <>
      <ul className={styles.sites}>
        {sites.data.map((site) => {
          const following = followed.has(site.id);
          return (
            <li key={site.id}>
              <SiteIcon site={site} size={34} />
              <div className={styles.siteText}>
                <h3>{site.title}</h3>
                <p className="muted">{site.description}</p>
              </div>
              <button
                type="button"
                className="button"
                aria-label={`${following ? "Following" : "Follow"} ${site.title}`}
                disabled={!folders.data}
                onClick={() => setSelected(site)}
              >
                {following ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                {following ? "Following" : "Follow"}
              </button>
            </li>
          );
        })}
      </ul>
      {selected && folders.data && (
        <FollowModal site={selected} folders={folders.data} onClose={() => setSelected(null)} />
      )}
    </>
  );
}

export default SiteList;
