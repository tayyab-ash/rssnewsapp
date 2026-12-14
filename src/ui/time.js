const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const date = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });
const full = new Intl.DateTimeFormat("en", { dateStyle: "full", timeStyle: "short" });
const day = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" });

// "12 minutes ago" or "5 hours ago" for the last day, then the date.
export const timeAgo = (value, now = Date.now()) => {
  const minutes = Math.round((new Date(value) - now) / 60000);
  if (minutes > -1) return "Just now";
  if (minutes > -60) return relative.format(minutes, "minute");
  if (minutes > -24 * 60) return relative.format(Math.round(minutes / 60), "hour");
  return date.format(new Date(value));
};

export const fullDate = (value) => full.format(new Date(value));
export const today = () => day.format(new Date());
