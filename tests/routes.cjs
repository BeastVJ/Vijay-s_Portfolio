const assert = require("node:assert/strict");
const test = require("node:test");
delete process.env.GEMINI_API_KEY;
delete process.env.RESEND_API_KEY;
function post(name, payload) {
  const { POST } = require("../.next/server/app/api/" + name + "/route.js")
    .routeModule.userland;
  return POST(
    new Request("http://localhost/api/" + name, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  );
}
test("chat validates questions", async () =>
  assert.equal((await post("chat", { question: "" })).status, 400));
test("chat answers from portfolio without a key", async () => {
  const res = await post("chat", { question: "Explain FlowShield" });
  assert.match(await res.text(), /Redis/);
});
test("contact rejects malformed submissions", async () =>
  assert.equal((await post("contact", {})).status, 400));
test("contact will not claim delivery without setup", async () =>
  assert.equal(
    (
      await post("contact", {
        name: "Test",
        email: "test@example.org",
        message: "Test",
      })
    ).status,
    503,
  ));
test("rate limiting", async () => {
  let res;
  for (let i = 0; i < 17; i++) res = await post("chat", { question: "hi" });
  assert.equal(res.status, 429);
});
