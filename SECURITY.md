# Security policy

## Reporting a vulnerability

Do not open a public issue for a security problem.

Write to hello@faxforagents.com with what you found, how to reproduce it and what an attacker could
do with it. We answer within 72 hours and keep you informed until it is fixed.

## Scope

In scope: this repository, the client libraries and tools published by the `faxforagents`
organization, and the `api.faxforagents.com` and `mcp.faxforagents.com` services.

Out of scope: findings that need a compromised machine or a leaked API key you already hold. Also out
of scope: rate limit exhaustion of your own key, and scanner output without a demonstrated impact.

## Handling your API key

Keys look like `ffa_live_...` and `ffa_test_...`. A live API key spends your prepaid wallet.

- Keep keys in environment variables, never in source control.
- The official clients read `FAXFORAGENTS_API_KEY` and send it to `api.faxforagents.com` only.
- Rotate an exposed key at once with `POST /v1/api-keys/{key_id}/rotate`. The old API key keeps working
  for 24 hours so a deploy can catch up, then stops.
- Give an agent a key of its own with the scopes it needs and nothing more. An agent's API key can never
  carry `approval:decide`, `key:admin`, `policy:admin`, `agent:admin`, `billing:write` or
  `webhook:admin`.

## Known advisories without a fix (checked 23 Dec 2026)

- domutils up to 4.0.2 (six advisories), css-what below 8.1.0 and parse5 7. They come in through
  `apify` 4, then `@crawlee/utils` and `cheerio` 1.2.0, the latest cheerio, which needs domutils 3, css-what 6
  and parse5 7. The fixed releases are new majors, and cheerio cannot run on them yet. domutils 4 drops `isTag`,
  which css-select 5 calls, and with an override `cheerio.load` fails with "adapter.isTag is not a function".
  This actor calls `Actor.init`, `Actor.getInput` and `Actor.pushData` and never parses HTML, so the parser
  code is not reached. The lockfile moves once cheerio supports the fixed releases.
