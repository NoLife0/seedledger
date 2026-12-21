# SeedLedger

A SERV Graph agent for smallholder irrigation decisions. It reasons
about whether paid satellite weather data would change today's
watering call, buys exactly that data through a Kite Passport x402
spending session capped at the service price, verifies the delivered
payload field by field, and returns one irrigation instruction.

Built for the Kite x SERV Builder Rewards program (Dec 2026 to
Feb 2027).

## How it works

SERV Graph nodes: assess-field, price-check, pay-and-fetch,
verify-delivery, advise. See `graphs/GRAPH-SPEC.md` and
`src/graph.js`.

Kite payment: `sessionRequest()` builds a `kpass session create`
request with per-transaction and total caps equal to the chosen
service price, USDC, 2h TTL. A human approves the session in Kite
Passport. Live execution requires `KITE_LIVE=1`; default is dry-run
and no money moves.

## Run

```sh
npm test
npm run demo
```

No dependencies. Node 20+.

## Safety

- Hard price cap per purchase, enforced before any session request.
- Services missing a required field are rejected even if cheaper.
- Delivered payloads are verified; missing or implausible fields fail
  delivery instead of producing advice.
- Dry-run by default. Live payment needs explicit human approval in
  Kite Passport.

## License

MIT
