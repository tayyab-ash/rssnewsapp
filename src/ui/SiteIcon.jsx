import { useState } from "react";
import { Rss } from "lucide-react";
import styles from "./ui.module.css";

// A site's own icon on a white tile, so dark icons stay visible in dark mode.
function SiteIcon({ site, size = 20 }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={styles.siteIcon} style={{ width: size, height: size }} aria-hidden="true">
      {failed || !site.iconUrl ? (
        <Rss size={size * 0.7} />
      ) : (
        <img src={site.iconUrl} alt="" loading="lazy" onError={() => setFailed(true)} />
      )}
    </span>
  );
}

export default SiteIcon;
