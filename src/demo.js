import { assessNeed, pickService, sessionRequest, verifyDelivery, receipt, advise } from "./agent.js";
import { servGraph } from "./graph.js";

const field = { soilMoisture: 0.28, daysSinceRain: 6, cropStage: "flowering" };
const services = [
  { id: "cheap-partial", url: "https://example.invalid/weather-basic", priceUsdc: 0.01, fields: ["tempC"] },
  { id: "full-weather", url: "https://example.invalid/weather-full", priceUsdc: 0.05, fields: ["rainMm24h", "tempC", "humidityPct"] }
];
const need = assessNeed(field);
console.log("graph", servGraph.name, servGraph.nodes.map(n => n.id).join(" -> "));
console.log("need", need);
const service = pickService(services, need.requiredFields, 0.1);
console.log("service", service.id, service.priceUsdc, "USDC");
console.log("kite session (dry-run)", sessionRequest(service, "SeedLedger irrigation weather purchase"));
const payload = { rainMm24h: 1.2, tempC: 34, humidityPct: 41 };
console.log("delivery", verifyDelivery(payload, need.requiredFields));
console.log("receipt sha256", receipt(payload, service));
console.log("advice", advise(payload));
