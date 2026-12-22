const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");

const html = readFileSync(".next/server/app/index.html", "utf8");

test("desktop opens in dark mode with profile, résumé, and project shortcuts", () => {
  assert.match(html, /class="desktop wall0 night-desktop"/);
  assert.match(html, /id="portfolio-name">Vijay Singh Bisht/);
  assert.match(html, /class="desktop-shortcuts"/);
  assert.match(html, /href="\/recruiter"/);
  assert.match(html, /View Projects/);
  assert.match(html, /Résumé\.pdf/);
});

test("phone launcher and dock expose all portfolio applications", () => {
  const apps = ["phone", "dock mobile"].flatMap((name) => {
    const nav = html.split(`<nav class="${name}"`)[1].split("</nav>")[0];
    return [...nav.matchAll(/<button aria-label="([^"]+)"/g)].map(
      (match) => match[1],
    );
  });
  assert.equal(apps.length, 16);
  assert.equal(new Set(apps).size, 16);
});
