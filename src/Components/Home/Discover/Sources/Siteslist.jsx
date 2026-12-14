import { API_URL } from "../../../../config";
import { useState, useEffect, useContext } from "react";
import styles from "./Siteslist.module.css";
import userContext from "../../../../UserContext";

function Siteslist() {
  const { currentKey, folders, folderName,
    setFolderName,
    handleSubmit,
    handleInputChange2 } = useContext(userContext);

  const [sites, setsites] = useState([]);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [siteData, setSiteData] = useState([]);
  const [folderKey, setFolderKey] = useState(null);

  // Function that fetches the sites list from Database and filter them according to on which catagory user Clicks ... i.e if user clicks on the Tech catagory it will fetch the sites and filter out only the sites with the 'tech' key attribute.
  const fetchSites = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/sites/fetchsites`
      );
      const data = await response.json();
      const mainData = data["0"];
      const filteredSites = mainData.sites.filter(
        (element) => element.key === currentKey
      );
      setsites(filteredSites);
    } catch (error) {
      console.error("Error fetching sites:", error);
    }
  };

  // Current Key stores the key of the catagories.
  // this function refreshes the current key on each render.
  useEffect(() => {
    if (currentKey !== null) {
      localStorage.setItem("currentKey", currentKey);
    }
    fetchSites();
    // eslint-disable-next-line
  }, [currentKey]);

  // Function to add new Feed Site item in the Folders created by user
  const handleAddItem = async () => {
    try {
      const response = await fetch(`${API_URL}/api/items/additem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: [
            {
              key: siteData[0],
              title: siteData[1],
              siteLink: siteData[2],
              siteDesc: siteData[3],
              iconLink: siteData[4],
              rssLink: siteData[5],
              folder: folderKey,
            },
          ],
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      setFolderName("");
    } catch (error) {
      console.error("Error adding Item:", error);
    }
  };

  //Toggles the popup window when creating a new folder from the feeds
  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  return (
    <div>
      <div className={``}>
        {isPopupVisible && (
          <div className={styles.popupContainer}>
            <div className={styles.popup}>
              <ul>
                {folders.map((element) => {
                  return (
                    <li
                      onClick={() => {
                        setFolderKey([element._id]);
                        handleAddItem();
                      }}
                      key={element._id}
                    >
                      <span>{element.name}</span>
                      <i
                        onClick={() => setFolderKey([element._id])}
                        className="fa-solid fa-plus"
                      ></i>
                    </li>
                  );
                })}
              </ul>
              <hr />
              <span>or create a new folder</span>
              <hr />
              <input
                id="name"
                name="name"
                type="text"
                value={folderName}
                onChange={handleInputChange2}
                placeholder="Topic, type, etc"
              />
              <button onClick={handleSubmit} className={`${styles.createBtn}`}>
                Create New Folder
              </button>
              <button className={`${styles.closeBtn}`} onClick={togglePopup}>
                Close
              </button>
            </div>
          </div>
        )}

        <div className={`${styles.sitesContainer} row g-3`}>
          {sites && sites.length > 0 ? (
            sites.map((element) => {
              return (
                <div
                  className={`${styles.siteCard} col-lg-8`}
                  key={element._id}
                >
                  <div className={`${styles.cardInner}`}>
                    <div className={`${styles.siteTitlediv}`}>
                      <div className={`${styles.siteImg}`}>
                        <img src={element.iconLink} alt="img" width={50} />
                      </div>
                      <div className={`${styles.siteTitle}`}>
                        <h5>{element.title}</h5>
                        <span>{element.siteLink}</span>
                        <p>{element.siteDesc}</p>
                      </div>
                    </div>
                    <div className={`${styles.followBtn}`}>
                      <button
                        onClick={() => {
                          setSiteData([
                            element.key,
                            element.title,
                            element.siteLink,
                            element.siteDesc,
                            element.iconLink,
                            element.rssLink,
                          ]);
                          togglePopup();
                        }}
                      >
                        Follow
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Siteslist;
