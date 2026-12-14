import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./theme/theme";
import { AuthProvider } from "./auth/AuthContext";
import RequireAuth from "./auth/RequireAuth";

import PublicShell from "./Components/Public/PublicShell";
import Landing from "./Components/Public/Landing";
import About from "./Components/Public/About";
import Contact from "./Components/Public/Contact";
import Terms from "./Components/Public/Terms";
import Login from "./Components/Public/Login";
import Signup from "./Components/Public/Signup";

import AppShell from "./Components/Home/AppShell";
import Discover from "./Components/Home/Discover/Discover";
import Profile from "./Components/Home/Profile";
import SearchPage from "./Components/Home/SearchPage";
import {
  AllPage,
  FeedsPage,
  FolderPage,
  PinsPage,
  ReadLaterPage,
  SitePage,
  TodayPage,
} from "./Components/Home/pages";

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

// Opens each page at the top instead of where the last one was scrolled to.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ScrollToTop />
          <AuthProvider>
            <Routes>
              <Route
                element={
                  <PublicShell>
                    <Outlet />
                  </PublicShell>
                }
              >
                <Route index element={<Landing />} />
                <Route path="aboutus" element={<About />} />
                <Route path="contactus" element={<Contact />} />
                <Route path="terms" element={<Terms />} />
              </Route>
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              <Route
                path="home"
                element={
                  <RequireAuth>
                    <AppShell>
                      <Outlet />
                    </AppShell>
                  </RequireAuth>
                }
              >
                <Route index element={<TodayPage />} />
                <Route path="all" element={<AllPage />} />
                <Route path="feeds" element={<FeedsPage />} />
                <Route path="feed/:siteId" element={<SitePage />} />
                <Route path="folder/:folderId" element={<FolderPage />} />
                <Route path="readlater" element={<ReadLaterPage />} />
                <Route path="pins" element={<PinsPage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="discover/*" element={<Discover />} />
                <Route path="user" element={<Profile />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
