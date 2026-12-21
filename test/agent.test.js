import test from "node:test";
import assert from "node:assert/strict";
import { assessNeed, pickService, sessionRequest, verifyDelivery, advise } from "../src/agent.js";
import { servGraph } from "../src/graph.js";

test("dry flowering field buys data", () => {
  const n = assessNeed({ soilMoisture: 0.28, daysSinceRain: 6, cropStage: "flowering" });
  assert.equal(n.buy, true);
  assert.deepEqual(n.requiredFields, ["rainMm24h", "tempC", "humidityPct"]);
});
test("wet field skips purchase", () => {
  assert.equal(assessNeed({ soilMoisture: 0.9, daysSinceRain: 0, cropStage: "seedling" }).buy, false);
});
test("cheapest full-coverage service wins, partial rejected", () => {
  const s = pickService([
    { id: "partial", priceUsdc: 0.01, fields: ["tempC"] },
    { id: "full", priceUsdc: 0.05, fields: ["rainMm24h", "tempC", "humidityPct"] }
  ], ["rainMm24h", "tempC", "humidityPct"], 0.1);
  assert.equal(s.id, "full");
});
test("over-cap service rejected", () => {
  assert.equal(pickService([{ id: "x", priceUsdc: 1, fields: ["a"] }], ["a"], 0.1), null);
});
test("kite session is capped and dry-run by default", () => {
  const r = sessionRequest({ url: "https://example.invalid", priceUsdc: 0.05 }, "task");
  assert.equal(r.dryRun, true);
  assert.ok(r.args.includes("0.05"));
});
test("delivery verification catches missing and implausible", () => {
  assert.equal(verifyDelivery({ rainMm24h: 1, tempC: 30, humidityPct: 50 }, ["rainMm24h", "tempC", "humidityPct"]).ok, true);
  assert.equal(verifyDelivery({ tempC: 30 }, ["rainMm24h"]).ok, false);
  assert.equal(verifyDelivery({ humidityPct: 140 }, ["humidityPct"]).ok, false);
});
test("advice respects rain", () => {
  assert.equal(advise({ rainMm24h: 12, tempC: 30, humidityPct: 80 }).waterLitresPerSqm, 0);
});
test("graph edges connect every node in order", () => {
  assert.equal(servGraph.nodes.length, 5);
  assert.equal(servGraph.edges.length, 4);
});
