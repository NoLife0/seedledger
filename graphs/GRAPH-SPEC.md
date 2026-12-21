# SERV Graph spec: seedledger-irrigation

Five reasoning/action nodes run in order on OpenServ:

1. assess-field: decide whether fresh paid weather data would change today's irrigation call.
2. price-check: pick the cheapest paid service covering every required field.
3. pay-and-fetch: request a Kite Passport spending session capped at the service price, execute the x402 paid call.
4. verify-delivery: reject payloads with missing or implausible fields.
5. advise: one irrigation instruction with amount, timing, reason.

Screenshot of this graph in the OpenServ builder goes in the biweekly X progress post once the agent is registered on the platform.
