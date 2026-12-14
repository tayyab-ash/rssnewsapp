import { API_URL } from "../config";

const TOKEN_KEY = "token";

// "Remember me" keeps the login in localStorage. Without it, the login lives in
// sessionStorage and ends when the tab is closed.
export const getToken = () =>
  sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
export const isRemembered = () => !sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token, remember = true) => {
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
  if (token) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
};

// Sent when the API refuses a login token, so the app can log out.
export const AUTH_EXPIRED_EVENT = "zenfeed:auth-expired";

export class ApiError extends Error {
  constructor(status, { code, message, details } = {}) {
    super(message || "Something went wrong. Try again.");
    this.status = status;
    this.code = code;
    this.details = details || [];
  }

  // { fieldName: "problem" } for showing errors next to form fields.
  fieldErrors() {
    return Object.fromEntries(this.details.map((d) => [d.field, d.message]));
  }
}

// Calls the ZenFeed API. Adds the login token, sends and reads JSON, and
// throws ApiError with the server's message when the request fails.
export async function api(path, { method = "GET", body, query } = {}) {
  const token = getToken();
  const url = new URL(`${API_URL}/api${path}`, window.location.origin);
  for (const [key, value] of Object.entries(query || {})) {
    if (value !== undefined && value !== null) url.searchParams.set(key, value);
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, {
      code: "network",
      message: "Could not reach ZenFeed. Check your connection and try again.",
    });
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  if (response.status === 401 && token) {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
  throw new ApiError(response.status, data && data.error);
}
