import { useContext } from "react";
import { Link } from "react-router-dom";
import ctstyle from "./ContactUs.module.css";
import themeContext from "../Context/Theme/ThemeContext";

const SECTIONS = [
  {
    title: "Using ZenFeed",
    text: "ZenFeed collects headlines and short descriptions from the public feeds of news sites and links to the full articles. Use it for your own reading, and do not try to disrupt it or reach other people's accounts.",
  },
  {
    title: "Your account",
    text: "Give a valid email address and keep your password to yourself. You are responsible for what happens under your account. Change your password from your profile if you think someone else knows it.",
  },
  {
    title: "Articles and links",
    text: "Articles belong to their publishers. ZenFeed does not write or check them and is not responsible for what they say or for the sites they link to. Articles are removed after about 30 days unless you pin them or save them for later.",
  },
  {
    title: "What we store",
    text: "We store your name, email address, a one-way hash of your password (never the password itself), your folders, the sites you follow and the articles you save. Messages you send through the contact form are stored so we can answer them. Site icons and article images load from other websites, which can see that your browser asked for them.",
  },
  {
    title: "Changes and availability",
    text: "ZenFeed is provided as it is. Feeds can stop working, and features can change or end. If these terms change, the new version appears on this page.",
  },
];

function Terms() {
  const mode = useContext(themeContext);
  const dark = mode.theme === "dark";

  return (
    <div className={ctstyle.section}>
      <div className="container">
        <div className="row">
          <div className="col-lg-8">
            <h2 className={`${ctstyle.headings} ${dark ? ctstyle.headingsDark : ctstyle.headingsLight}`}>
              Terms and Conditions
            </h2>
            <div className={`${ctstyle.desctext} ${dark ? ctstyle.descDark : ctstyle.descLight} mt-4`}>
              {SECTIONS.map((section) => (
                <section key={section.title} className="mb-4">
                  <h3 className="h5">{section.title}</h3>
                  <p>{section.text}</p>
                </section>
              ))}
              <p>
                Questions, or want your account deleted? <Link to="/contactus">Contact us</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Terms;
