const assert = require("node:assert/strict");
const test = require("node:test");
const { POST } = require("../.next/server/app/api/ask-vijay/route.js")
  .routeModule.userland;

async function ask(body, ip = "unit") {
  const res = await POST(
    new Request("http://localhost/api/ask-vijay", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "x-real-ip": ip },
    }),
  );
  return {
    res,
    events: (await res.text())
      .trim()
      .split("\n")
      .filter(Boolean)
      .map(JSON.parse),
  };
}

test("local answers return an allowlisted project action and support a follow-up", async () => {
  delete process.env.GEMINI_API_KEY;
  const result = await ask({
    question: "How does it work?",
    history: [{ role: "user", text: "Tell me about ChronoGen" }],
  });
  assert.equal(result.res.status, 200);
  assert.equal(result.events[0].source, "Local portfolio");
  assert.match(result.events[1].text, /genetic algorithm/i);
  assert.deepEqual(result.events[1].action, {
    code: "OPEN_PROJECTS",
    project: "chronogen",
  });
});

test("oversized input is rejected before a provider call", async () => {
  const result = await ask({ question: "a".repeat(20000) });
  assert.equal(result.res.status, 400);
});

test("provider text streams and executable or out-of-catalog actions are discarded", async () => {
  const original = global.fetch;
  process.env.GEMINI_API_KEY = "unit-test-key";
  const sse = (parts) =>
    "data: " +
    JSON.stringify({ candidates: [{ content: { parts } }] }) +
    "\r\n\r\n";
  global.fetch = async () =>
    new Response(
      sse([{ text: "Vijay" }]) +
        sse([
          { text: " built ChronoGen." },
          {
            functionCall: {
              name: "navigate",
              args: { code: "OPEN_PROJECTS", project: "https://example.org" },
            },
          },
        ]),
    );
  try {
    const result = await ask({ question: "Show ChronoGen" }, "provider");
    assert.equal(result.events[0].source, "Gemini");
    assert.deepEqual(
      result.events.filter((event) => event.text).map((event) => event.text),
      ["Vijay", " built ChronoGen."],
    );
    assert.deepEqual(result.events.at(-1).action, {
      code: "OPEN_PROJECTS",
      project: "chronogen",
    });
  } finally {
    global.fetch = original;
    delete process.env.GEMINI_API_KEY;
  }
});

test("provider quota errors return the local fallback", async () => {
  const original = global.fetch;
  process.env.GEMINI_API_KEY = "unit-test-key";
  global.fetch = async () => new Response(null, { status: 429 });
  try {
    const result = await ask({ question: "Open resume" }, "quota");
    assert.equal(result.events[0].source, "Local portfolio");
    assert.deepEqual(result.events[1].action, { code: "OPEN_RESUME" });
  } finally {
    global.fetch = original;
    delete process.env.GEMINI_API_KEY;
  }
});
