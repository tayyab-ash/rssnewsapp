import { useTheme } from "../theme/theme";
import light from "./logo-light.png";
import dark from "./logo-dark.png";

function Logo({ width = 121 }) {
  const { theme } = useTheme();
  return (
    <img
      src={theme === "dark" ? dark : light}
      alt="ZenFeed"
      width={width}
      height={Math.round((width * 70) / 242)}
    />
  );
}

export default Logo;
