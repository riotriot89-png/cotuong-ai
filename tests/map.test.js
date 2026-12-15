import test from "node:test";
import assert from "node:assert/strict";
import { sites, route, allowed, project, unproject } from "../src/farm.js";
test("all trading destinations are reachable without walking through obstacles", () => {
  const stops = Object.values(sites).filter(([x]) => x !== null);
  for (const [x, y] of stops)
    for (const [a, b] of stops) {
      if (a === x && b === y) continue;
      const steps = route(x, y, a, b);
      assert.deepEqual(steps[0], [a, b]);
      assert.ok(steps.every(([u, v]) => allowed(u, v)));
    }
});
test("village trading area has no plot collisions or farm destinations", () => {
  assert.deepEqual(
    Object.keys(sites).filter((k) => sites[k][0] !== null),
    ["market", "exchange", "dock", "kitchen"],
  );
  for (const x of [472, 664, 856])
    for (const y of [568, 744]) {
      assert.equal(allowed(x, y), true);
      assert.deepEqual(unproject(...project(x, y)).map(Math.round), [x, y]);
    }
});
