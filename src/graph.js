// SERV Graph definition. Each node is a reasoning step the OpenServ
// platform executes; edges carry typed state between steps.
export const servGraph = {
  name: "seedledger-irrigation",
  version: 1,
  nodes: [
    { id: "assess-field", kind: "reason", prompt: "Given crop, soil moisture, and last rainfall, decide whether fresh satellite weather data would change today's irrigation decision. Answer with need score 0..1 and the exact data fields required." },
    { id: "price-check", kind: "reason", prompt: "Given the needed fields and candidate paid data services with prices, pick the cheapest service that covers every required field. Reject services missing a field." },
    { id: "pay-and-fetch", kind: "action", prompt: "Request a Kite Passport spending session capped at the chosen price, execute the x402 paid call, and return the delivered payload with its receipt." },
    { id: "verify-delivery", kind: "reason", prompt: "Check the delivered payload contains every required field with plausible values. If a field is missing or implausible, mark delivery failed and do not buy again from that service today." },
    { id: "advise", kind: "reason", prompt: "Turn verified weather data into one irrigation instruction for today: water amount, timing, and the reason in one sentence." }
  ],
  edges: [
    ["assess-field", "price-check"],
    ["price-check", "pay-and-fetch"],
    ["pay-and-fetch", "verify-delivery"],
    ["verify-delivery", "advise"]
  ]
};
