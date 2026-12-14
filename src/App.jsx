import { useContext, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import styles from "./App.module.css";
import themeContext from "./Components/Context/Theme/ThemeContext";
import { AuthProvider } from "./auth/AuthContext";
import RequireAuth from "./auth/RequireAuth";

import Login from "./Components/Authentication/Login";
import Signup from "./Components/Authentication/Signup";
import AboutUs from "./Components/Landingpage/AboutUs";
import ContactUs from "./Components/Landingpage/ContactUs";
import Footer from "./Components/Landingpage/Footer";
import Header from "./Components/Landingpage/Header";
import Landingpage from "./Components/Landingpage/Landingpage";

import Homepage from "./Components/Home/Homepage";
import DiscoverFeeds from "./Components/Home/Discover/DiscoverFeeds";
import Siteslist from "./Components/Home/Discover/Sources/Siteslist";
import TodayNews from "./Components/Home/TodayNews";
import { FeedPage, FolderPage } from "./Components/Home/MainFeedPage";
import ReadLater from "./Components/Home/ReadLater";
import Pins from "./Components/Home/Pins";
import UserAccount from "./Components/Home/UserAccountPage/UserAccount";
import ConfirmLogout, { LogoutDialogProvider } from "./Components/Home/UserAccountPage/ConfirmLogout";

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        // Retry only problems that may pass: network errors and server errors.
        retry: (failures, error) => failures < 2 && (!error.status || error.status >= 500),
      },
    },
  });

function Discover() {
  return (
    <div>
      <div className={`${styles.discoverPg}`}>
        <div className={`${styles.contentAreaHeading}`}>
          <h2>Discover</h2>
          <h4>Follow your favourite websites</h4>
        </div>
        <div className={`${styles.feedSearch}`}>
          <input type="text" />
          <button>Search</button>
        </div>
        <Routes>
          <Route index element={<DiscoverFeeds />} />
          <Route path="sources/:categoryKey" element={<Siteslist />} />
        </Routes>
      </div>
    </div>
  );
}

function SignedInApp() {
  const shrink = useContext(themeContext);
  return (
    <LogoutDialogProvider>
      <Homepage />
      <ConfirmLogout />
      <div>
        <div className={`${styles.mainContainer} ${styles[shrink.NewsShrink]}`}>
          <div className={`${styles.contentArea} container`}>
            <div className={`${styles.newsPage}`}>
              <div>
                <Routes>
                  <Route index element={<TodayNews />} />
                  <Route path="user" element={<UserAccount />} />
                  <Route path="feed/:siteId" element={<FeedPage />} />
                  <Route path="folder/:folderId" element={<FolderPage />} />
                  <Route path="readlater" element={<ReadLater />} />
                  <Route path="pins" element={<Pins />} />
                  <Route path="discover/*" element={<Discover />} />
                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Routes>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LogoutDialogProvider>
  );
}

function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route
              path="/*"
              element={
                <>
                  <Header />
                  <div>
                    <Routes>
                      <Route index element={<Landingpage />} />
                      <Route path="aboutus" element={<AboutUs />} />
                      <Route path="contactus" element={<ContactUs />} />
                    </Routes>
                  </div>
                  <Footer />
                </>
              }
            />
            <Route
              path="/home/*"
              element={
                <RequireAuth>
                  <SignedInApp />
                </RequireAuth>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
