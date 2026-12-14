import { useContext, useEffect } from "react";
import themeContext from "../Context/Theme/ThemeContext";
import Sidebar from "./Sidebar";
import Header from "./Header2";

function Homepage() {
  const mode = useContext(themeContext);
  useEffect(() => {
    if (mode.theme === "dark") {
      document.body.style.background = "#141416";
    } else {
      document.body.style.background = "white";
    }
    return () => {
      document.body.style.background = "";
    };
  }, [mode.theme]);

  return (
    <div>
      <div>
        <Sidebar />
      </div>
      <div>
        <Header />
      </div>

    </div>
  );
}

export default Homepage;
