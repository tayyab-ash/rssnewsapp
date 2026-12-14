import { useState, useEffect } from "react";
import UserContext from "./UserContext";
import { API_URL } from "./config";


function UserState({ children }) {
  // Manages the state of Create folder dialog box hiddenn/show
  const [CRFboxState, setCRFboxState] = useState("");
  // Manages the state of list of Folders hidden/show
  const [CRFlist, setCRFlist] = useState("CRFhidden");
  
  const [ExtendSidebar, setExtendSidebar] = useState(null);
  const [articles, setarticles] = useState([]);
  const [folders, setfolders] = useState([]);

  const [currentKey, setCurrentKey] = useState(() => {
    return localStorage.getItem("currentKey") || null;
  });

  const [feedPageTitle, setfeedPageTitle] = useState(() => {
    const storedState = localStorage.getItem("feedPageTitle");
    return storedState ? JSON.parse(storedState) : {};
  });

  useEffect(() => {
    localStorage.setItem("feedPageTitle", JSON.stringify(feedPageTitle));
  }, [feedPageTitle]);

  const [categories, setcategories] = useState([]);

  const fetchCatagories = async () => {
    const response = await fetch(
      `${API_URL}/api/catagories/fetchcategory`
    );
    const data = await response.json();
    const mainData = data["0"];
    setcategories(mainData.categories);
  };

  const fetchFolders = async () => {
    const response = await fetch(
      `${API_URL}/api/folders/getfolders`
    );
    const data = await response.json();
    const mainData = data["0"];
    setfolders(mainData.folders);
  };

  const [currentFeed, setCurrentFeed] = useState(() => {
    return localStorage.getItem("currentFeed") || null;
  });
  const [rssFeed, setRssFeed] = useState([]);

  const fetchRss = async () => {
    const response = await fetch(`${API_URL}/api/feed/fetchrss`);
    const data = await response.json();
    const filteredRss = data.filter(
      (element) => element.source_name === currentFeed
    );
    setRssFeed(filteredRss);
    // Today shows the newest stored articles from every source.
    const newestFirst = [...data].sort(
      (a, b) => new Date(b.publish_date) - new Date(a.publish_date)
    );
    setarticles(newestFirst.slice(0, 50));
  };

  useEffect(() => {
    if (currentFeed !== null) {
      localStorage.setItem("currentFeed", currentFeed);
    }
    fetchRss();
    // eslint-disable-next-line
  }, [currentFeed]);

  useEffect(() => {
    fetchFolders();
    fetchCatagories();
    const storedSidebarState = JSON.parse(localStorage.getItem("Sidebar"));
    setExtendSidebar(storedSidebarState !== null ? storedSidebarState : false);
    if (folders) {
      setCRFboxState("CRFhidden");
      setCRFlist("");
    } else {
      setCRFboxState("");
    }
  }, [folders]);

  const [userData, setUserData] = useState([])
  const fetchUser = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/fetchuser`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem('token')
        },
      });
      const responseData = await response.json();
      setUserData(responseData)
    } catch (error) {
      console.error("Error adding Item:", error);
    }
  };

  useEffect(() => {
    fetchUser()
  }, [])
  


  //to manage the visibility of Logout Dialog Box
  const [isVisible, setIsVisible] = useState(false); // State to manage visibility

  const handleClose = () => {
    setIsVisible(false);
  }



  // State that stores the Folder Name.
  const [folderName, setFolderName] = useState("");

  // Handles the input coming from the Follow feed input
  const handleInputChange2 = (e) => {
    setFolderName(e.target.value);
  };

  //Function to create a New Folder from feed list.
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${API_URL}/api/folders/addfolders/6677edace72093527ab053b5`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ folders: [{ name: folderName }] }),
        }
      );
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      setFolderName("");
    } catch (error) {
      console.error("Error creating folder:", error);
    }
  };

  return (
    <UserContext.Provider
      value={{
        folderName,
        setFolderName,
        handleSubmit,
        handleInputChange2,

        ExtendSidebar,
        CRFboxState,
        CRFlist,
        articles,
        folders,
        currentKey,
        categories,
        feedPageTitle,
        rssFeed,
        currentFeed,
        isVisible,
        userData,
        setIsVisible,
        handleClose,
        setCurrentFeed,
        setfeedPageTitle,
        setExtendSidebar,
        fetchFolders,
        setCurrentKey,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export default UserState;
