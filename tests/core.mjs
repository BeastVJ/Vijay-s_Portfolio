import test from "node:test";
import assert from "node:assert/strict";
import { simulate, modes, plan } from "../src/lib/simulation.ts";
for (const mode of modes)
  test(mode, () => {
    const result = simulate(mode, 20, 2, 10, 10);
    assert.ok(result.every((r) => r.accepted + r.rejected === 20));
    assert.ok(result.every((r) => r.rejected > 0));
    assert.ok(result[2].accepted > 0);
    assert.equal(simulate(mode, 1, 1, 10, 10)[20].rejected, 0);
  });
test("fixed window resets", () =>
  assert.deepEqual(
    simulate(modes[1], 8, 2, 10, 10)
      .slice(0, 3)
      .map((r) => r.accepted),
    [8, 2, 8],
  ));
test("scheduling detects impossible constraints", () => {
  assert.ok(plan(1, 5, 1, 1).progress.at(-1) > 0);
  assert.equal(plan(4, 4, 2, 4).progress.at(-1), 0);
});
