import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "./App";

const user = { id: "u1", firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", role: "user" };
const wired = { id: "s1", title: "Wired", description: "Tech and culture.", siteUrl: "https://wired.com", iconUrl: "https://e.com/i.png" };
const article = (id, title, publishedAt, site = wired) => ({
  id, title, description: "Text", link: `https://example.com/${id}`, imageUrl: null, publishedAt, site,
});

// jsdom has no modal dialogs; showing and hiding is all these tests need.
HTMLDialogElement.prototype.showModal ??= function () {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function () {
  this.open = false;
};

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
  sessionStorage.clear();
  calls = [];
  routes = {
    "GET /auth/me": () => [200, { user }],
    "GET /folders": () => [200, { folders: [] }],
    "GET /articles": () => [200, { articles: [], nextCursor: null }],
    "GET /sites": () => [200, { sites: [wired] }],
    "GET /saved/pins": () => [200, { articles: [], nextCursor: null }],
    "GET /saved/readlater": () => [200, { articles: [], nextCursor: null }],
    "GET /categories": () => [200, { categories: [] }],
  };
  vi.stubGlobal("scrollTo", () => Promise.resolve()); // as current browsers do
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
  render(<App />);
};

const type = (label, value) =>
  fireEvent.change(document.getElementById(label), { target: { value } });

test("the landing page opens at /", () => {
  open("/");
  expect(screen.getByRole("heading", { level: 1, name: /Read the news you chose/ })).toBeTruthy();
});

test("signed-in pages send visitors to the login page", async () => {
  open("/home/discover");
  await screen.findByRole("heading", { name: "Log in" });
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
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Email or password is incorrect.");

  type("password", "right-password");
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  await screen.findByText("Newer story");
  expect(window.location.pathname).toBe("/home");
  expect(localStorage.getItem("token")).toBe("new-token");

  const articlesCall = calls.find((c) => c.path === "/articles");
  expect(articlesCall.query).toEqual({ following: "true", hours: "24" });
  expect(articlesCall.headers.Authorization).toBe("Bearer new-token");
  const titles = screen.getAllByRole("heading", { level: 2, name: /story/ }).map((el) => el.textContent);
  expect(titles[0]).toContain("Newer story");
  expect(titles[1]).toContain("Older story");
  expect(screen.getByText("Apr 6, 2024")).toBeTruthy();
  expect(screen.getByText(/You're caught up/)).toBeTruthy();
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
  fireEvent.click(screen.getByLabelText(/I accept the/));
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

  fireEvent.click(await screen.findByRole("button", { name: "Follow Wired" }));
  const popup = await screen.findByRole("dialog", { name: "Follow Wired" });
  fireEvent.click(within(popup).getByRole("button", { name: "Tech" }));

  expect(await screen.findByText("Following Wired in Tech.")).toBeTruthy();
  const follow = calls.find((c) => c.method === "POST");
  expect(follow.path).toBe("/folders/f2/sites");
  expect(follow.body).toEqual({ siteId: "s1" });
  await screen.findByRole("button", { name: "Following Wired" });
  expect(within(popup).getByRole("button", { name: "Tech" }).getAttribute("aria-pressed")).toBe("true");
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
  expect(await screen.findByText(/You do not follow any sites yet/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Find sites to follow" })).toBeTruthy();
});

test("logging out clears the token and returns to the landing page", async () => {
  open("/home/user", { loggedIn: true });
  await waitFor(() => expect(document.getElementById("email")?.value).toBe("ada@example.com"));
  expect(document.getElementById("firstName").value).toBe("Ada");
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, log out" }));
  await screen.findByRole("heading", { name: /Read the news you chose/ });
  expect(window.location.pathname).toBe("/");
  expect(localStorage.getItem("token")).toBeNull();
});

const sent = (method) => calls.filter((c) => c.method === method);

test("without Remember me the login lives in this tab only", async () => {
  routes["POST /auth/login"] = () => [200, { token: "tab-token", user }];
  open("/login");
  expect(screen.queryByText(/google|forget/i)).toBeNull();
  type("email", "ada@example.com");
  type("password", "right-password");
  fireEvent.click(screen.getByLabelText(/Remember me/));
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  await waitFor(() => expect(window.location.pathname).toBe("/home"));
  expect(sessionStorage.getItem("token")).toBe("tab-token");
  expect(localStorage.getItem("token")).toBeNull();
});

test("folders can be renamed and deleted, and sites unfollowed", async () => {
  routes["GET /folders"] = () => [200, { folders: [{ id: "f1", name: "Tech", sites: [wired] }] }];
  routes["PATCH /folders/:id"] = () => [200, {}];
  routes["DELETE /folders/:id"] = () => [204];
  routes["DELETE /folders/:id/sites/:id"] = () => [204];
  open("/home/folder/f1", { loggedIn: true });

  fireEvent.click(await screen.findByRole("button", { name: "Unfollow Wired" }));
  await waitFor(() => expect(sent("DELETE").map((c) => c.path)).toEqual(["/folders/f1/sites/s1"]));

  fireEvent.click(screen.getByRole("button", { name: "Rename Tech" }));
  fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: "Science" } });
  fireEvent.click(screen.getByRole("button", { name: "Save name" }));
  await waitFor(() => expect(sent("PATCH")[0]?.body).toEqual({ name: "Science" }));

  fireEvent.click(await screen.findByRole("button", { name: "Delete Tech" }));
  expect(sent("DELETE")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Delete folder" }));
  await waitFor(() => expect(sent("DELETE").at(-1).path).toBe("/folders/f1"));
  await waitFor(() => expect(window.location.pathname).toBe("/home"));
});

test("pinning shows at once and is undone when it fails", async () => {
  routes["GET /articles"] = () => [200, { articles: [{ ...article("a1", "A story", "2024-01-01T00:00:00Z"), pinned: false, readLater: false }], nextCursor: null }];
  routes["PUT /saved/:id"] = (url, body) =>
    body.pinned ? [200, { pinned: true, readLater: false }] : [500, { error: { code: "internal", message: "It broke." } }];
  open("/home/all", { loggedIn: true });

  fireEvent.click(await screen.findByRole("button", { name: "Add to Pins" }));
  const remove = await screen.findByRole("button", { name: "Remove from Pins" });
  expect(sent("PUT")[0]).toMatchObject({ path: "/saved/a1", body: { pinned: true } });

  fireEvent.click(remove);
  expect(await screen.findByText("It broke.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Remove from Pins" })).toBeTruthy();
});

test("the header search finds articles and sites and keeps the search in the address", async () => {
  routes["GET /articles"] = (url) => [200, { articles: url.searchParams.get("search") ? [article("a1", "Found story", "2024-01-01T00:00:00Z")] : [], nextCursor: null }];
  open("/home", { loggedIn: true });
  const header = screen.getByRole("banner");
  const box = within(header).getByRole("searchbox");
  fireEvent.change(box, { target: { value: " wired & co " } });
  fireEvent.submit(box.closest("form"));
  await screen.findByText("Found story");
  expect(window.location.pathname + window.location.search).toBe("/home/search?q=wired%20%26%20co");
  expect(calls.find((c) => c.path === "/articles" && c.query.search).query).toEqual({ search: "wired & co" });
  expect(calls.find((c) => c.path === "/sites").query).toEqual({ search: "wired & co" });
  expect(screen.getByRole("button", { name: "Follow Wired" })).toBeTruthy();
  expect(within(header).getByRole("searchbox").value).toBe("wired & co");
});

test("the theme button is in the header, not the sidebar", () => {
  open("/home", { loggedIn: true });
  const theme = { name: /Use (light|dark) theme/ };
  expect(within(screen.getByRole("banner")).getByRole("button", theme)).toBeTruthy();
  expect(within(screen.getByRole("complementary", { name: "Sidebar" })).queryByRole("button", theme)).toBeNull();
});

test("a new email needs the password, and its errors show by the field", async () => {
  routes["PATCH /auth/me"] = (url, body) =>
    body.currentPassword === "right"
      ? [200, { user: { ...user, email: body.email } }]
      : [400, { error: { code: "validation_failed", message: "x", details: [{ field: "currentPassword", message: "Your current password is not correct." }] } }];
  open("/home/user", { loggedIn: true });
  await waitFor(() => expect(document.getElementById("email")).toBeTruthy());
  expect(document.getElementById("emailPassword")).toBeNull();
  type("email", "new@example.com");
  type("emailPassword", "wrong");
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByText("Your current password is not correct.");
  type("emailPassword", "right");
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByText("Your changes are saved.");
  expect(localStorage.getItem("token")).toBe("good-token");
});

test("changing the password keeps this login with the new token", async () => {
  routes["POST /auth/password"] = () => [200, { token: "fresh-token", user }];
  open("/home/user", { loggedIn: true });
  await waitFor(() => expect(document.getElementById("newPassword")).toBeTruthy());
  type("currentPassword", "old-password");
  type("newPassword", "new-password-1");
  type("repeatPassword", "different");
  fireEvent.click(screen.getByRole("button", { name: "Change password" }));
  await screen.findByText("The passwords do not match.");
  expect(sent("POST")).toHaveLength(0);
  type("repeatPassword", "new-password-1");
  fireEvent.click(screen.getByRole("button", { name: "Change password" }));
  await screen.findByText(/Your password is changed/);
  expect(localStorage.getItem("token")).toBe("fresh-token");
});

test("the contact form sends the message and then clears", async () => {
  routes["POST /contact"] = () => [201, { received: true }];
  open("/contactus");
  type("fname", "Ada");
  type("lname", "Lovelace");
  type("email", "ada@example.com");
  type("message", "Hello there, ZenFeed.");
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  await screen.findByText("Your message was sent. Thank you.");
  expect(sent("POST")[0].body).toEqual({ firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", message: "Hello there, ZenFeed." });
  expect(document.getElementById("message").value).toBe("");
});

test("the footer links to real pages", () => {
  open("/terms");
  expect(screen.getByRole("heading", { name: "Terms and conditions" })).toBeTruthy();
  const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  for (const page of ["/aboutus", "/contactus", "/terms"]) expect(hrefs).toContain(page);
});

test("the theme is remembered, and follows the device until one is picked", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  open("/");
  expect(document.documentElement.dataset.theme).toBe("dark");
  fireEvent.click(screen.getByRole("button", { name: "Use light theme" }));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("theme")).toBe("light");
  cleanup();
  open("/");
  expect(document.documentElement.dataset.theme).toBe("light");
});

test("the landing demo shows stories from the sites that are switched on", async () => {
  const espn = { ...wired, id: "s2", title: "ESPN" };
  routes["GET /sites"] = () => [200, { sites: [wired, espn] }];
  routes["GET /articles"] = (url) => {
    const site = url.searchParams.get("site") === "s1" ? wired : espn;
    return [200, { articles: [article(site.id, `${site.title} story`, "2024-01-01T00:00:00Z", site)], nextCursor: null }];
  };
  open("/");
  await screen.findByText("Wired story");
  fireEvent.click(screen.getByRole("checkbox", { name: "Wired" }));
  await waitFor(() => expect(screen.queryByText("Wired story")).toBeNull());
  expect(screen.getByText("Pick a site to see its latest stories.")).toBeTruthy();
});

test("the sites in a folder can be hidden, and stay hidden", async () => {
  routes["GET /folders"] = () => [200, { folders: [{ id: "f1", name: "Tech", sites: [wired] }] }];
  open("/home/pins", { loggedIn: true });
  const toggle = await screen.findByRole("button", { name: "Sites in Tech" });
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(toggle);
  expect(screen.queryByRole("link", { name: "Wired" })).toBeNull();
  expect(JSON.parse(localStorage.getItem("closedFolders"))).toEqual({ f1: true });
});

const wideScreen = () =>
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query.includes("min-width"),
    addEventListener() {},
    removeEventListener() {},
  }));

test("on wide screens Pins and Read later move from the sidebar to the panel", async () => {
  wideScreen();
  let pinned = true;
  routes["GET /saved/pins"] = () => [200, { articles: pinned ? [{ ...article("a1", "Pinned story", "2024-01-01T00:00:00Z"), pinned: true, readLater: false }] : [], nextCursor: null }];
  routes["PUT /saved/:id"] = () => {
    pinned = false;
    return [200, { pinned: false, readLater: false }];
  };
  open("/home", { loggedIn: true });
  const panel = screen.getByRole("complementary", { name: "Your articles" });
  const pins = within(panel).getByRole("region", { name: "Pins" });
  await within(pins).findByText("Pinned story");
  const sidebar = screen.getByRole("complementary", { name: "Sidebar" });
  expect(within(sidebar).queryByRole("link", { name: "Pins" })).toBeNull();

  fireEvent.click(within(pins).getByRole("button", { name: "Remove from Pins: Pinned story" }));
  await waitFor(() => expect(within(pins).queryByText("Pinned story")).toBeNull());
  expect(sent("PUT")[0]).toMatchObject({ path: "/saved/a1", body: { pinned: false } });
});

test("narrow screens have no panel and keep the sidebar links", async () => {
  open("/home", { loggedIn: true });
  const sidebar = screen.getByRole("complementary", { name: "Sidebar" });
  expect(within(sidebar).getByRole("link", { name: "Pins" })).toBeTruthy();
  expect(screen.queryByRole("complementary", { name: "Your articles" })).toBeNull();
});

test("opened articles are listed as recently visited, newest first, per account", async () => {
  wideScreen();
  routes["GET /articles"] = () => [200, { articles: [article("a1", "First story", "2024-01-02T00:00:00Z"), article("a2", "Second story", "2024-01-01T00:00:00Z")], nextCursor: null }];
  open("/home/all", { loggedIn: true });
  const recent = screen.getByRole("region", { name: "Recently visited" });
  const main = screen.getByRole("main");
  await waitFor(() => expect(calls.some((c) => c.path === "/auth/me")).toBe(true));
  const openStory = async (title) => fireEvent.click(await within(main).findByRole("link", { name: new RegExp(title) }));
  await openStory("First story");
  await openStory("Second story");
  await openStory("First story");
  const listed = within(recent).getAllByRole("link").map((a) => a.textContent);
  expect(listed).toEqual([expect.stringContaining("First story"), expect.stringContaining("Second story")]);
  expect(JSON.parse(localStorage.getItem("recent:u1"))).toHaveLength(2);

  fireEvent.click(within(recent).getByRole("button", { name: "Clear recently visited" }));
  expect(within(recent).queryAllByRole("link")).toHaveLength(0);
});
