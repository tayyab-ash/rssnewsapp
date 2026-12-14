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
  sessionStorage.clear();
  calls = [];
  routes = {
    "GET /auth/me": () => [200, { user }],
    "GET /folders": () => [200, { folders: [] }],
    "GET /articles": () => [200, { articles: [], nextCursor: null }],
    "GET /sites": () => [200, { sites: [wired] }],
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
  expect(articlesCall.query).toEqual({ following: "true", hours: "24" });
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
  expect(screen.getByRole("link", { name: "Discover feeds" })).toBeTruthy();
});

test("logging out clears the token and returns to the landing page", async () => {
  open("/home/user", { loggedIn: true });
  await waitFor(() => expect(document.getElementById("email")?.value).toBe("ada@example.com"));
  expect(document.getElementById("firstName").value).toBe("Ada");
  fireEvent.click(screen.getByRole("button", { name: "Logout" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes" }));
  await screen.findByText("Welcome to our site");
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
  fireEvent.click(screen.getByLabelText("Remember me"));
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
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
  fireEvent.click(screen.getByRole("button", { name: "Yes" }));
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

test("Discover search asks the API and keeps the search in the address", async () => {
  open("/home/discover", { loggedIn: true });
  const box = await screen.findByRole("searchbox");
  fireEvent.change(box, { target: { value: "wired & co" } });
  fireEvent.submit(box.closest("form"));
  await screen.findByText("Tech and culture.");
  expect(window.location.search).toBe("?q=wired%20%26%20co");
  expect(calls.find((c) => c.path === "/sites").query).toEqual({ search: "wired & co" });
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
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
  await screen.findByText("Your current password is not correct.");
  type("emailPassword", "right");
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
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
  fireEvent.click(screen.getByRole("button", { name: "Change Password" }));
  await screen.findByText("The passwords do not match.");
  expect(sent("POST")).toHaveLength(0);
  type("repeatPassword", "new-password-1");
  fireEvent.click(screen.getByRole("button", { name: "Change Password" }));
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
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));
  await screen.findByText("Thank you. Your message was sent.");
  expect(sent("POST")[0].body).toEqual({ firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", message: "Hello there, ZenFeed." });
  expect(document.getElementById("message").value).toBe("");
});

test("the footer links to real pages", () => {
  open("/terms");
  expect(screen.getByRole("heading", { name: "Terms and Conditions" })).toBeTruthy();
  const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  for (const page of ["/aboutus", "/contactus", "/terms"]) expect(hrefs).toContain(page);
});
