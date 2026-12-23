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

## Dependency advisories (reviewed 23 Dec 2026)

### domutils 3.2.2: six advisories, reviewed as unreachable

[GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and
[GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr) are high.
[GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w),
[GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762),
[GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj) and
[GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) are moderate. All six are denial
of service on a deeply nested or hostile HTML or XML document. All are fixed in domutils 4.1.0.

The chain is `apify` 4.0.0, `@crawlee/utils` 4.0.0 and `cheerio` 1.2.0. Under cheerio sit `cheerio-select`
2.1.0, `css-select` 5.2.2 and `htmlparser2` 10.1.0. cheerio 1.2.0 and cheerio-select 2.1.0 are the newest
releases, and both ask for domutils 3. With domutils 4.1.2 forced, cheerio fails on its first selector with
"adapter.isTag is not a function". css-select 5 calls `isTag`, and domutils 4 no longer exports it.

Reachability, read on this source and lock on Node 22:

- `src/` imports `Actor`, `ActorInputError` and `log` from `apify`, and nothing else outside Node. It reads
  a JSON input, calls our API with `fetch` and reads each answer with `JSON.parse`. Nothing is parsed as
  HTML or XML.
- Outside cheerio's own packages, one installed module imports cheerio: `@crawlee/utils/internals/cheerio.js`.
  The helpers that reach it (`htmlToText`, `extractUrlsFromCheerio`, `parseOpenGraph` and
  `social.parseHandlesFromHtml`) are only re-exported. No other file in the install calls them.
- Under V8 coverage, a bare `import('apify')` ran 2 functions in the HTML chain and none in domutils,
  css-what or parse5. Three Actor runs against a stand-in API ran the same 2 and nothing more. One was a
  delivered send with nested HTML in every JSON answer and in the input text. One was a send whose API
  answered 500 with a nested HTML body. One was a keyless check whose `/healthz` answered 503 with one.
- A control that parsed and selected with cheerio ran 117 functions in those three packages, `find`,
  `removeSubsets` and `textContent` among them.

So no document reaches domutils from this Actor. The package stays installed, and the six alerts are
dismissed as not used, with this review as the reason. `test/dependencies.test.js` fails after 2027-01-05,
so the review is read again by then. Take domutils 4 if cheerio can run on it. Otherwise read reachability
again and move the date.

### css-what and parse5: fixed by overrides

css-what 8.1.0 fixes `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942` and `GHSA-9j36-46c5-8qff`. parse5 8.1.1
fixes `GHSA-wp8c-jm64-5g84`. cheerio 1.2.0 asks for css-what 6
and parse5 7, so `package.json` forces both with `overrides`. 17 selectors and 7 parse and serialize checks
gave the same results on the old lock and on this one. `test/dependencies.test.js` keeps a part of them in
CI. Remove the two overrides once cheerio asks for these versions itself.
