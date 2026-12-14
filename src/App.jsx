
import styles from "./App.module.css";
import React from "react";
import Login from "./Components/Authentication/Login";
import Signup from "./Components/Authentication/Signup";
import AboutUs from "./Components/Landingpage/AboutUs";
import ContactUs from "./Components/Landingpage/ContactUs";
import Footer from "./Components/Landingpage/Footer";
import Header from "./Components/Landingpage/Header";
import Landingpage from "./Components/Landingpage/Landingpage";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useContext } from "react";
import themeContext from "./Components/Context/Theme/ThemeContext";
import userContext from "./UserContext";
import UserState from "./UserState";

import Homepage from "./Components/Home/Homepage";
import DiscoverFeeds from "./Components/Home/Discover/DiscoverFeeds";
import TodayNews from "./Components/Home/TodayNews";

import Siteslist from "./Components/Home/Discover/Sources/Siteslist";
import MainFeedPage from "./Components/Home/MainFeedPage";
import ReadLater from "./Components/Home/ReadLater";
import UserAccount from "./Components/Home/UserAccountPage/UserAccount";
import Pins from "./Components/Home/Pins";
import ConfirmLogout from "./Components/Home/UserAccountPage/ConfirmLogout";


function App() {
  const shrink = useContext(themeContext);
  const { folders, categories } = useContext(userContext);

  

  return (
    <>
      <Router>
        <Routes>
          <Route
            path="/*"
            element={
              <React.Fragment>
                <Header />
                <div>
                  <Routes>
                    <Route exact path="/" element={<Landingpage />} />
                    <Route exact path="/aboutus" element={<AboutUs />} />
                    <Route exact path="/contactus" element={<ContactUs />} />
                  </Routes>
                </div>
                <Footer />
              </React.Fragment>
            }
          />

          <Route
            path="/home/*"
            element={
              <React.Fragment>
                <Homepage />
                <ConfirmLogout/>
                <div>
                  <div
                    className={`${styles.mainContainer} ${
                      styles[shrink.NewsShrink]
                    }`}
                  >
                    <div className={`${styles.contentArea} container`}>
                      <div className={`${styles.newsPage}`}>
                        <div>
                          <Routes>
                            <Route exact path="/" element={<TodayNews />} />
                            <Route exact path="/user" element={<UserAccount/>} />
                            {
                              folders.map((element)=>{
                                return(
                                  element.items.map((item)=>{
                                    return(
                                      <Route key={item.key} exact path={`/${item.title}`} element={<MainFeedPage />}/>
                                    )
                                  })
                                )
                              })
                            }
                            
                            <Route exact path="/readlater" element={<ReadLater/>} />
                            <Route exact path="/pins" element={<Pins/>} />
                            <Route
                              path="/discover/*"
                              element={
                                <React.Fragment>
                                  <div>
                                    <div className={`${styles.discoverPg}`}>
                                      <div
                                        className={`${styles.contentAreaHeading}`}
                                      >
                                        <h2>Discover</h2>
                                        <h4>Follow your favourite websites</h4>
                                      </div>
                                      <div className={`${styles.feedSearch}`}>
                                        <input type="text" />
                                        <button>Search</button>
                                      </div>
                                      <Routes>
                                        <Route exact path="/" element={<DiscoverFeeds/>}/>
                                        {categories.map((element)=>{
                                          return(
                                          <Route key={element.key} path={`/sources/${element.key}`} element={<Siteslist/>}/>
                                          )})} 
                                        
                                      </Routes>
                                      
                                    </div>
                                    <Routes>
                                    </Routes>
                                  </div>
                                </React.Fragment>
                              }
                            />
                          </Routes>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            }
          />
          <Route exact path="/login" element={<Login />} />
          <Route exact path="/signup" element={<Signup />} />
        </Routes>
      </Router>
    </>
  );
}

function AppWithState() {
  return (
    <UserState>
      <App />
    </UserState>
  );
}

export default AppWithState;
