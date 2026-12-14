import { Link } from "react-router-dom";
import styles from "./Public.module.css";
import useTitle from "../../ui/useTitle";

function About() {
  useTitle("About");
  return (
    <article className={styles.page}>
      <h1>About ZenFeed</h1>
      <p className={styles.lead}>
        Most news apps are built to keep you scrolling. ZenFeed is built so you can stop.
      </p>
      <p>
        You follow the sites you trust and sort them into folders. New stories appear in one list,
        newest first. There is no ranking and nothing is slipped in between. When you have seen the
        last 24 hours, Today tells you so.
      </p>

      <h2>Where the stories come from</h2>
      <p>
        Many news sites publish a feed: a public list of their latest headlines. ZenFeed reads those
        feeds regularly and shows you the headline, a short description and a picture when there is
        one. Every headline opens the full article on the site that wrote it.
      </p>

      <h2>How long articles stay</h2>
      <p>
        Articles are kept for about 30 days. Ones you pin or save for later stay until you remove
        them.
      </p>

      <h2>Missing a site?</h2>
      <p>
        <Link to="/contactus">Tell us which one</Link>. If it has a working feed, it can be added.
      </p>
    </article>
  );
}

export default About;
