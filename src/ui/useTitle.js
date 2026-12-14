import { useEffect } from "react";

// Names the browser tab after the page.
const useTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ZenFeed` : "ZenFeed";
  }, [title]);
};

export default useTitle;
