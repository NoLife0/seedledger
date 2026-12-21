import { createHash } from "node:crypto";

// Deterministic core mirroring the SERV Graph nodes, so the decision
// logic is testable offline. Live runs delegate reasoning to the
// OpenServ platform and payment to Kite Passport.

export function assessNeed({ soilMoisture, daysSinceRain, cropStage }) {
  if (soilMoisture < 0 || soilMoisture > 1) throw new Error("soilMoisture 0..1");
  let score = (1 - soilMoisture) * 0.6 + Math.min(daysSinceRain, 10) / 10 * 0.3;
  if (cropStage === "flowering") score += 0.1;
  score = Math.min(1, Number(score.toFixed(3)));
  return {
    score,
    buy: score >= 0.45,
    requiredFields: ["rainMm24h", "tempC", "humidityPct"]
  };
}

export function pickService(services, requiredFields, maxPriceUsdc) {
  const eligible = services.filter(s =>
    s.priceUsdc <= maxPriceUsdc &&
    requiredFields.every(f => s.fields.includes(f)));
  if (!eligible.length) return null;
  return eligible.sort((a, b) => a.priceUsdc - b.priceUsdc)[0];
}

// Builds the Kite Passport session request. Live execution shells out
// to kpass only when KITE_LIVE=1 and a human approved the session;
// default is dry-run so no money moves in tests or demos.
export function sessionRequest(service, taskSummary) {
  return {
    command: "kpass",
    args: ["session", "create", "--task-summary", taskSummary,
      "--max-amount-per-tx", String(service.priceUsdc),
      "--max-total-amount", String(service.priceUsdc),
      "--ttl", "2h", "--assets", "USDC", "--output", "json"],
    serviceUrl: service.url,
    dryRun: process.env.KITE_LIVE !== "1"
  };
}

export function verifyDelivery(payload, requiredFields) {
  const missing = requiredFields.filter(f => payload?.[f] === undefined);
  const implausible = [];
  if (payload?.humidityPct !== undefined && (payload.humidityPct < 0 || payload.humidityPct > 100)) implausible.push("humidityPct");
  if (payload?.rainMm24h !== undefined && payload.rainMm24h < 0) implausible.push("rainMm24h");
  return { ok: missing.length === 0 && implausible.length === 0, missing, implausible };
}

export function receipt(payload, service) {
  const body = JSON.stringify({ payload, service: service.id, priceUsdc: service.priceUsdc });
  return createHash("sha256").update(body).digest("hex");
}

export function advise(payload) {
  if (payload.rainMm24h >= 8) return { waterLitresPerSqm: 0, when: "skip", reason: "Rain in the last 24h already covers today's need." };
  if (payload.tempC >= 33 && payload.humidityPct < 45) return { waterLitresPerSqm: 6, when: "early-morning", reason: "Hot and dry air pulls moisture fast, water before heat builds." };
  return { waterLitresPerSqm: 3, when: "morning", reason: "Moderate conditions, standard watering holds soil moisture." };
}
