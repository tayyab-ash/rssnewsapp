import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "./App";
import ThemeState from "./Components/Context/Theme/ThemeState";

const user = { id: "u1", firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", role: "user" };
const wired = { id: "s1", title: "Wired", description: "Tech and culture.", siteUrl: "https://wired.com", iconUrl: "https://e.com/i.png" };
const article = (id, title, publishedAt, site = wired) => ({
  id, title, description: "Text", link: `https://example.com/${id}`, imageUrl: null, publishedAt, site,
});

let routes;
let calls;

// A fake API: routes["GET /articles"] = (url, body) => [status, json]
const reply = (status, body) => Promise.resolve({
  ok: status < 400,
  status,
  json: async () => body,
});

beforeEach(() => {
  localStorage.clear();
  calls = [];
  routes = {
    "GET /auth/me": () => [200, { user }],
    "GET /folders": () => [200, { folders: [] }],
    "GET /articles": () => [200, { articles: [], nextCursor: null }],
    "GET /sites": () => [200, { sites: [wired] }],
    "GET /categories": () => [200, { categories: [] }],
  };
  vi.stubGlobal("scrollTo", () => {});
  vi.stubGlobal(
    "fetch",
    vi.fn((input, init = {}) => {
      const url = new URL(input);
      const method = init.method || "GET";
      const path = url.pathname.replace(/^\/api/, "");
      const body = init.body ? JSON.parse(init.body) : undefined;
      calls.push({ method, path, query: Object.fromEntries(url.searchParams), body, headers: init.headers || {} });
      const handler = routes[`${method} ${path}`] || routes[`${method} ${path.replace(/\/[a-z]*\d[a-z0-9]*(?=\/|$)/g, "/:id")}`];
      if (!handler) return reply(404, { error: { code: "not_found", message: "Not found." } });
      return reply(...handler(url, body));
    })
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const open = (path, { loggedIn = false } = {}) => {
  if (loggedIn) localStorage.setItem("token", "good-token");
  window.history.pushState({}, "", path);
  render(
    <ThemeState>
      <App />
    </ThemeState>
  );
};

const type = (label, value) =>
  fireEvent.change(document.getElementById(label), { target: { value } });

test("the landing page opens at /", () => {
  open("/");
  expect(screen.getByText("Welcome to our site")).toBeTruthy();
});

test("signed-in pages send visitors to the login page", async () => {
  open("/home/discover");
  await screen.findByText("Login to continue");
  expect(window.location.pathname).toBe("/login");
});

test("logging in stores the token and opens Today with followed articles", async () => {
  routes["POST /auth/login"] = (url, body) =>
    body.password === "right-password" ? [200, { token: "new-token", user }] : [401, { error: { code: "unauthorized", message: "Email or password is incorrect." } }];
  routes["GET /articles"] = () => [200, {
    articles: [article("a2", "Newer story", "2024-04-06T12:00:00Z"), article("a1", "Older story", "2024-03-05T12:00:00Z")],
    nextCursor: null,
  }];
  open("/login");

  type("email", "ada@example.com");
  type("password", "wrong-password");
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
  expect((await screen.findByRole("alert")).textContent).toBe("*Incorrect email or password");

  type("password", "right-password");
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
  await screen.findByText("Newer story");
  expect(window.location.pathname).toBe("/home");
  expect(localStorage.getItem("token")).toBe("new-token");

  const articlesCall = calls.find((c) => c.path === "/articles");
  expect(articlesCall.query.following).toBe("true");
  expect(articlesCall.headers.Authorization).toBe("Bearer new-token");
  const titles = screen.getAllByText(/story$/).map((el) => el.textContent);
  expect(titles).toEqual(["Newer story", "Older story"]);
  expect(screen.getByText("Wired · 04/06/2024")).toBeTruthy();
});

test("signup checks the passwords and terms, then shows the server's errors by field", async () => {
  routes["POST /auth/signup"] = () => [409, { error: { code: "conflict", message: "An account with this email already exists." } }];
  open("/signup");
  type("fname", "Ada");
  type("lname", "Lovelace");
  type("email", "ada@example.com");
  type("password", "long-enough-1");
  type("cpassword", "different-1");
  fireEvent.submit(document.getElementById("password").closest("form"));

  expect(await screen.findByText("The passwords do not match.")).toBeTruthy();
  expect(screen.getByText("Accept the terms and conditions to continue.")).toBeTruthy();
  expect(calls.some((c) => c.path === "/auth/signup")).toBe(false);

  type("cpassword", "long-enough-1");
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(document.getElementById("password").closest("form"));
  expect(await screen.findByText("An account with this email already exists.")).toBeTruthy();
  expect(calls.find((c) => c.path === "/auth/signup").body).toEqual({
    firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", password: "long-enough-1",
  });
  expect(window.location.pathname).toBe("/signup");
});

test("following a site saves it in the folder that was clicked", async () => {
  let folders = [{ id: "f1", name: "News", sites: [] }, { id: "f2", name: "Tech", sites: [] }];
  routes["GET /folders"] = () => [200, { folders }];
  routes["POST /folders/:id/sites"] = (url, body) => {
    const folder = folders.find((f) => url.pathname.includes(f.id));
    folders = folders.map((f) => (f === folder ? { ...f, sites: [wired] } : f));
    return [201, { site: body.siteId }];
  };
  open("/home/discover/sources/tech", { loggedIn: true });

  fireEvent.click(await screen.findByRole("button", { name: "Follow" }));
  const popup = (await screen.findByText("Follow Wired in")).parentElement;
  fireEvent.click(within(popup).getByText("Tech"));

  expect(await screen.findByText("Following Wired in Tech.")).toBeTruthy();
  const follow = calls.find((c) => c.method === "POST");
  expect(follow.path).toBe("/folders/f2/sites");
  expect(follow.body).toEqual({ siteId: "s1" });
  await screen.findByRole("button", { name: "Following" });
  expect(calls.find((c) => c.path === "/sites").query.category).toBe("tech");
});

test("a feed page reads the site from the address and loads more on request", async () => {
  routes["GET /articles"] = (url) =>
    url.searchParams.get("cursor") === "page2"
      ? [200, { articles: [article("b2", "Second page story", "2024-01-01T00:00:00Z")], nextCursor: null }]
      : [200, { articles: [article("b1", "First page story", "2024-02-01T00:00:00Z")], nextCursor: "page2" }];
  open("/home/feed/s1", { loggedIn: true });

  await screen.findByText("First page story");
  expect(await screen.findByRole("heading", { name: "Wired" })).toBeTruthy();
  expect(calls.find((c) => c.path === "/articles").query.site).toBe("s1");

  fireEvent.click(screen.getByRole("button", { name: "Load more" }));
  await screen.findByText("Second page story");
  expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
});

test("an expired login goes back to the login page with a message", async () => {
  routes["GET /auth/me"] = () => [401, { error: { code: "unauthorized", message: "Your login has expired. Log in again." } }];
  open("/home", { loggedIn: true });
  await screen.findByText("Your login has expired. Log in again.");
  expect(window.location.pathname).toBe("/login");
  expect(localStorage.getItem("token")).toBeNull();
});

test("Today with no followed feeds points to Discover", async () => {
  open("/home", { loggedIn: true });
  expect(await screen.findByText(/Follow your favourite feeds to get started/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Discover feeds" })).toBeTruthy();
});

test("logging out clears the token and returns to the landing page", async () => {
  open("/home/user", { loggedIn: true });
  await waitFor(() => expect(document.getElementById("email").value).toBe("ada@example.com"));
  expect(document.getElementById("name").value).toBe("Ada Lovelace");
  fireEvent.click(screen.getByRole("button", { name: "Logout" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes" }));
  await screen.findByText("Welcome to our site");
  expect(window.location.pathname).toBe("/");
  expect(localStorage.getItem("token")).toBeNull();
});
