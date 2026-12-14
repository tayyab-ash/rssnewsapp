import footer from "./Footer.module.css"
import { useContext } from 'react'
import { Link } from "react-router-dom"
import themeContext from '../Context/Theme/ThemeContext'

function Footer() {
  const mode = useContext(themeContext)
  return (
    <div className={`${footer.footcontainer}`}>
      <div className={`container`}>
        <div className={`row mb-5`}>
          <div className={`col-md-6 col-lg-4`}>
            <div className={`${footer.widget}`}>
              <h3 className={`${mode.theme === "dark"? footer.fhDark:""}`}>About ZenFeed</h3>
              <p className={`${mode.theme === "dark"? footer.fpDark:""}`}>We prioritize credibility and accuracy, ensuring that you receive trustworthy information from reputable sources.</p>
            </div>
          </div>
          <div className={`col-md-6 col-lg-4 pl-lg-5`}>
            <div className={`${footer.widget}`}>
              <h3 className={`${mode.theme === "dark"? footer.fhDark:""}`}>Pages</h3>
              <ul className={`${footer.links} ${mode.theme === "dark"? footer.linksDark:""}`}>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/aboutus">About</Link>
                </li>
                <li>
                  <Link to="/contactus">Contact Us</Link>
                </li>
                <li>
                  <Link to="/terms">Terms and Conditions</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className={`col-md-6 col-lg-4`}>
            <div className={`${footer.widget}`}>
              <h3 className={`${mode.theme === "dark"? footer.fhDark:""}`}>Contact Us</h3>
              <ul className={`${footer.links} ${mode.theme === "dark"? footer.linksDark:""}`}>
                <li>
                  <span>info@zenfeed.com</span>
                </li>
                <li>
                  <span>040 4507839</span>
                </li>
                <li>
                  <span>123 Street, Sahiwal, Punjab, Pakistan</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className={`row`}>
          <div className={`${footer.copyright} ${mode.theme === "dark"? footer.copyrightDark:""} col-lg-12 text-center`}>
            <p>Copyright ©2024 All rights reserved | ZenFeed</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Footer
