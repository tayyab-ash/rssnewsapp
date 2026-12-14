// Address of the ZenFeed API. Empty means "same address as this page": the dev
// server then passes /api on to the backend (see vite.config.mjs).
export const API_URL = import.meta.env.VITE_API_URL || "";
