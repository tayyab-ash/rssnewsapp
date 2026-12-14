import styles from "./Sidebar.module.css";
import { Link, useLocation } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import themeContext from "../Context/Theme/ThemeContext";
import { useCreateFolder, useFolders } from "../../api/queries";
import SidebarFolder from "./SidebarFolder";

//Images
import home from "./images/home.png";
import rss from "./images/rss.png";
import rss2 from "./images/rss 2.png";
import user from "./images/user.png";
import sidebar from "./images/sidebar.png";
import Today from "./images/Today.png";
import Today2 from "./images/Today2.png";
import Readlater from "./images/Read later.png";
import Readlater2 from "./images/Read later2.png";
import Pins from "./images/Pins.png";
import Pins2 from "./images/Pins2.png";
import list from "./images/list.png";

function Sidebar() {
  const shrink = useContext(themeContext);
  const location = useLocation()
  const [ExtendSidebar, setExtendSidebar] = useState(
    () => JSON.parse(localStorage.getItem("Sidebar")) || false
  );
  const foldersQuery = useFolders();
  const folders = foldersQuery.data || [];
  const hasFolders = folders.length > 0;
  // Before the folders load, show neither the prompt nor the list.
  const CRFboxState = foldersQuery.isPending || hasFolders ? "CRFhidden" : "";
  const CRFlist = hasFolders ? "" : "CRFhidden";

  const createFolder = useCreateFolder();
  const [folderName, setFolderName] = useState("");

  // State mannaging the create folder sidebar
  const [extendCreateFolder, setextendCreateFolder] = useState(null);
  // This state manages the expanding of Folder and their corresponding websites list.
  const [hiddenState, setHiddenState] = useState(() => {
    const storedState = localStorage.getItem("hiddenState");
    return storedState ? JSON.parse(storedState) : {};
  });

  // Function to handle the CreateFolderSidebar.
  let handleCreateFolderSidebar = () => {
    if (extendCreateFolder === null) {
      setextendCreateFolder("showCreateFolderSidebar");
    } else {
      setextendCreateFolder(null);
      createFolder.reset();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createFolder.mutate(folderName, {
      onSuccess: () => {
        setFolderName("");
        setextendCreateFolder(null);
      },
    });
  };

  // Function that hides or shows the list of websites in the folders.
  const webListHidden = (folderId) => {
    setHiddenState((prevState) => {
      const newState = { ...prevState, [folderId]: !prevState[folderId] };
      return newState;
    });
  };

  
  
  // Function to store the state of Folder list hidden/show in the localStorage so that refreshing the page doesnt effect it.
  useEffect(() => {
    localStorage.setItem("hiddenState", JSON.stringify(hiddenState));
  }, [hiddenState]);

  return (
    <div>
      <div className={`${styles.mainSidebar}`}>
        <div
          className={`${styles.createFolderSidebar} ${styles[extendCreateFolder]}`}
        >
          <div
            onClick={handleCreateFolderSidebar}
            className={`${styles.closeButton}`}
          >
            <i className="fa-solid fa-xmark"></i>
          </div>
          <form className={`${styles.createFolderSidebarInner}`} onSubmit={handleSubmit}>
            <h2>Create new folder</h2>
            <div className={`${styles.inputArea}`}>
              <label htmlFor="folderTitle">Title</label>
              <input
                id="folderTitle"
                type="text"
                placeholder="Topic, type, etc"
                value={folderName}
                maxLength={50}
                onChange={(e) => setFolderName(e.target.value)}
              />
            </div>
            {createFolder.isError && (
              <p className={styles.formError}>
                {createFolder.error.fieldErrors().name || createFolder.error.message}
              </p>
            )}
            <button type="submit" disabled={createFolder.isPending || !folderName.trim()}>
              Create
            </button>
          </form>
        </div>

        <div className={styles.sidebar}>
          <div className="mt-5 d-flex flex-column">
            <div className={`${styles.imgContainer}`}>
              <Link to="/home">
                <img src={home} alt="home" />
              </Link>
            </div>
            <div className={`${styles.imgContainer} mt-4`}>
              <img
                src={sidebar}
                onClick={() => {
                  setExtendSidebar(!ExtendSidebar);
                  localStorage.setItem(
                    "Sidebar",
                    JSON.stringify(!ExtendSidebar)
                  );
                  shrink.handleExpand();
                }}
                alt="sidebar"
              />
            </div>
          </div>
          <div className={`${styles.imgContainer}`}>
            <Link to="/home/discover">
              <img src={location.pathname.startsWith('/home/discover') ? rss2:rss} alt="feed" />
            </Link>
          </div>
          <div className={`${styles.imgContainer} mb-5`}>
            <Link to='/home/user'>
            <img src={user} alt="user" />
            </Link>
            
          </div>
        </div>

        <div
          className={`${styles.sidebar2} ${
            ExtendSidebar ? styles.showSidebar : null
          }`}
        >
          <div className={`${styles.innerSidebar}`}>
            <div className={`${styles.list}`}>
              <ul>
                <Link to="/home"
                
                >
                  <li className={`${location.pathname === '/home'? styles.activeItem:""}`}>
                    <img src={location.pathname === '/home'? Today2: Today} alt="" /> Today
                  </li>
                </Link>

                <Link to="/home/readlater">
                  <li className={`${location.pathname === '/home/readlater'? styles.activeItem:""}`}>
                    <img src={location.pathname === '/home/readlater'? Readlater2: Readlater} alt="" /> Read Later
                  </li>
                </Link>

                <Link to="/home/pins">
                <li className={`${location.pathname === '/home/pins'? styles.activeItem:""}`}>
                  <img src={location.pathname === '/home/pins'? Pins2: Pins} alt="" /> Pins
                </li>
                </Link>
                
              </ul>
            </div>

            <div className={`${styles.feeds}`}>
              <p>Feeds</p>
            </div>

            <div className={`${styles.createFolder} ${styles[CRFboxState]}`}>
              <p>Create a folder to start reading your favourite content.</p>
              <button onClick={handleCreateFolderSidebar}>Create Folder</button>
            </div>

            <div className={`${styles.feedList} ${styles[CRFlist]}`}>
              <div className={`${styles.folderName}`}>
                <ul>
                  <li>
                    <div>
                      <img src={list} alt="" />
                      <Link
                        to="/home/all"
                        className={location.pathname === "/home/all" ? styles.activeLink : ""}
                      >
                        All
                      </Link>
                    </div>
                  </li>
                  <div>
                    {folders.map((folder) => (
                      <SidebarFolder
                        key={folder.id}
                        folder={folder}
                        collapsed={Boolean(hiddenState[folder.id])}
                        onToggle={() => webListHidden(folder.id)}
                      />
                    ))}

                    <div className={`${styles.newFolder} mt-2`}>
                      <p onClick={handleCreateFolderSidebar}>
                        Create New Folder
                      </p>
                    </div>
                  </div>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
