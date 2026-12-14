import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import App from "./App";
import ThemeState from "./Components/Context/Theme/ThemeState";

const article = (title, publish_date) => ({
  _id: title,
  source_name: "Wired",
  title,
  description: "Text",
  publish_date,
  cover_image: null,
  link: "https://example.com/story",
});

const responses = {
  "/api/feed/fetchrss": [
    article("Older story", "2024-03-05T12:00:00Z"),
    article("Newer story", "2024-04-06T12:00:00Z"),
  ],
  "/api/catagories/fetchcategory": [{ categories: [] }],
  "/api/auth/fetchuser": { fname: "Test" },
};

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("scrollTo", () => {});
  vi.stubGlobal(
    "fetch",
    vi.fn((url) =>
      // Folders stay pending: the app reloads them endlessly until Phase 4 (E1).
      url in responses
        ? Promise.resolve({ ok: true, json: async () => responses[url] })
        : new Promise(() => {})
    )
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const open = (path) => {
  window.history.pushState({}, "", path);
  render(
    <ThemeState>
      <App />
    </ThemeState>
  );
};

test("the landing page opens at /", () => {
  open("/");
  expect(screen.getByText("Welcome to our site")).toBeTruthy();
});

test("the login page opens at /login", () => {
  open("/login");
  expect(screen.getByText("Login to continue")).toBeTruthy();
});

test("Today lists articles newest first with their own dates", async () => {
  open("/home");
  await screen.findByText("04/06/2024");
  const titles = screen.getAllByText(/story$/).map((el) => el.textContent);
  expect(titles).toEqual(["Newer story", "Older story"]);
  expect(screen.getByText("03/05/2024")).toBeTruthy();
});
