import { useEffect } from "react";
import ThemeContext from "./ThemeContext";
import { useState } from "react";
import "./ThemeState.css";

function ThemeState(props) {
  const [theme, settheme] = useState("dark");
  const [btnTheme, setbtnTheme] = useState("btndark");
  const [btn2Theme, setbtn2Theme] = useState("btn2dark");
  const [headingTheme, setheadingTheme] = useState("headingsDark");
  const [animation, setanimation] = useState("fade-up");
  const [NewsShrink, setNewsShrink] = useState('');


  
  const handleExpand = () => {
    if (NewsShrink === '') {
      setNewsShrink('mainShrink')
      } else {
      setNewsShrink('')
      }
      localStorage.setItem('bodyExpand', JSON.stringify(!NewsShrink));
    };

    useEffect(() => {
     const bodyExpand = JSON.parse(localStorage.getItem('bodyExpand'))
     setNewsShrink(bodyExpand?  'mainShrink' : '');
    }, [])
    


  const themeDark = () => {
    document.body.classList.remove("light");
    settheme("dark");
    setbtnTheme("btndark");
    setbtn2Theme("btn2dark");
    setheadingTheme("headingsDark");
    setanimation("");
  };

  const themeLight = () => {
    document.body.classList.add("light");
    settheme("light");
    setbtnTheme("btnlight");
    setbtn2Theme("btn2light");
    setheadingTheme("headingsLight");
    setanimation("");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        btnTheme,
        btn2Theme,
        headingTheme,
        animation,
        themeDark,
        themeLight,
        handleExpand,
        NewsShrink,
        setNewsShrink
      }}
    >
      {props.children}
    </ThemeContext.Provider>
  );
}

export default ThemeState;
