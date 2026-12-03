# 1. Executive Summary

## 1.1 Project Overview

A single-endpoint Node.js HTTP service in five files on Node 20 and Express 4.19.2. The router answers `GET /hello`, and the implicit `HEAD`, with the byte-exact `Hello world` under `text/plain; charset=utf-8` and `Content-Length: 11`, and sends every other request to a JSON 404. The entry point resolves `PORT`, binds `0.0.0.0`, announces the bound port on one line, reports listen failures with exit 1, and exits 0 on `SIGINT` or `SIGTERM`.

## 1.2 Completion Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion — 68% Complete
    "Completed Work (34h)" : 34
    "Remaining Work (16h)" : 16
```

| Metric | Value |
|---|---|
| Total Hours | 50 |
| Completed Hours (Baseline: Human with agentic-assist) | 34 |
| Remaining Hours | 16 |

34 hours completed out of 50 total hours = **68% complete** (34 ÷ (34 + 16) × 100). Every functional and lifecycle requirement is implemented; the remaining 16 hours are release hardening.

## 1.3 Key Accomplishments

- `GET /hello`, and the implicit `HEAD`, return the exact 11-byte greeting.
- Every unmatched path or method, case variants included, gets the 21-byte JSON 404.
- Query strings, trailing slashes and bodies are ignored, not rejected.
- The bound port is announced on one stdout line, so `PORT=0` runs are reachable.
- `EADDRINUSE` names the port on stderr and exits 1; other listen errors report theirs too.
- `SIGINT` and `SIGTERM` exit 0, bounded at five seconds with a half-open client.
- `npm test` runs four tests over the router and the process, exiting 0 on its own; `express` is pinned at exactly `4.19.2` with no dev dependencies.

## 1.4 Critical Unresolved Issues

**0 of 7** acceptance criteria remain open. Eight release-hardening items do — five need work, three need a decision — and none blocks the service from running as delivered.

| Issue | Impact | Owner | ETA |
|---|---|---|---|
| Contract behaviours with no automated assertion: the 404 pair's headers, `HEAD`, query and body leniency, trailing slash, non-POST wrong methods, the invalid-`PORT` fallback, the listen-error handler and the `SIGINT` exit code (1 item) | A regression in any of them leaves the suite green | Backend owner | 5h |
| Two in-repository documents still describe the removed single-file server (`blitzy/documentation/`) (1 item) | A reader following them runs a file that no longer exists | Documentation owner | 4h |
| Advisories in the pinned `express@4.19.2`: one reachable through query parsing, thirteen unreachable (1 item) | Moderate denial-of-service exposure on a publicly bound service | Dependency owner | 3h |
| Install reproducibility: no `.gitignore` and no committed lockfile (1 item) | Two installs can differ below the direct dependency | Release owner | 1.5h |
| Node-version harness gap: `engines.node` is `">=20"`, while `npm test` discovers the suite only on Node 20 (1 item) | A Node 22 host reports a red suite for correct code | Release owner | 1h |
| Case-sensitive routing (`src/app.js:4`) is a setting the specification does not name (1 item) | Behaviour a product owner has not ratified | Product owner | 0.5h |
| The five-second shutdown bound (`src/server.js:4`, `:36`) is a latency policy the specification does not name (1 item) | In-flight requests longer than five seconds are cut | Product owner | 0.5h |
| Removal of two pre-existing tracked files (`README.md`, root `server.js`) is unratified (1 item) | History and documentation changed beyond the five-file enumeration | Product owner | 0.5h |

## 1.5 Access Issues

No access issues identified. The service integrates with nothing — no database, third-party API, credential or environment file — and the only privileged action it needs, a failing bind, is provoked inside an isolated network namespace.

## 1.6 Recommended Next Steps

1. **[High]** Assert what the suite misses: the 404 headers, `HEAD`, the leniencies, the `PORT` fallback, the listen-error diagnostics, the `SIGINT` exit.
2. **[High]** Refresh the two documents under `blitzy/documentation/` still describing the removed server.
3. **[High]** Settle the dependency pin: evaluate `express@4.22.3` and re-run the seven criteria if it moves.
4. **[Medium]** Add a `.gitignore`, decide the lockfile policy, and record that `npm test` needs Node.js 20.x.
5. **[Low]** Ratify case-sensitive routing, the five-second shutdown bound and the removal of the two superseded files.

# 2. Project Hours Breakdown

## 2.1 Completed Work Detail

| Component | Hours | Description |
|---|---|---|
| `package.json` manifest and dependency pin | 2 | The manifest the specification fixes field for field: name, version, `private`, `main`, both scripts, `express` at exactly `4.19.2` as the only dependency, `engines.node` `">=20"`, no `type` field and no `devDependencies`; install verified to resolve the same version. |
| `src/app.js` application module | 3 | `GET /hello` with the content type set explicitly and the literal greeting, plus the terminal catch-all that answers every unmatched request with the JSON 404; exports the app and never listens, reads the environment or prints. |
| `src/server.js` entry point | 6 | Port resolution with a strict integer predicate and the 3000 fallback, the `0.0.0.0` bind, the single listening line built from the bound port, the `EADDRINUSE` and other listen-error diagnostics with exit 1, and the `SIGINT`/`SIGTERM` shutdown — all behind the `require.main` guard. |
| `test/hello.test.js` HTTP integration tests | 3 | Three tests over one ephemeral-port server: the success status, content type, content length and exact body, plus both JSON 404 paths; hook-based setup and teardown so the runner exits on its own. |
| `test/server.test.js` process test | 7 | Spawns the entry point with `PORT=0`, recovers the OS-assigned port from the listening line, asserts the port is not the fallback, requests the greeting, terminates with `SIGTERM`, and asserts exit 0 — with bounded waits, whole-output diagnostics, a spawn-error rejection handled where it is created, and a teardown that releases the child's pipes and handle. |
| Acceptance verification across the seven criteria | 9 | Each criterion exercised end to end: byte-level `curl` transcripts, the full routing matrix, the port table, the lifecycle cases (idle, absent and half-open clients, repeated signals), concurrent-request determinism, boundary and malformed input, and the security probe sweep. |
| Legacy single-file service and README removal | 2 | Removal of the pre-existing single-file server and the README that documented it, with verification that the legacy response is unreachable and that no shipped path references either file. |
| Architecture, purity and seam verification | 2 | Import-graph walk, `require.main` inertness, the listening-line seam between entry point and test, and the comment and style census. |
| **Total** | **34** | Matches Completed Hours in Section 1.2. |

## 2.2 Remaining Work Detail

| Category | Hours | Priority |
|---|---|---|
| Contract test breadth: assertions for the eight behaviours no test exercises | 5 | High |
| Repository documentation refresh: the two documents that still describe the removed server | 4 | High |
| Dependency advisory decision: evaluate `express@4.22.3`, re-pin, re-verify | 3 | High |
| Install reproducibility policy: `.gitignore` for generated artefacts and the lockfile decision | 1.5 | Medium |
| Node-version harness guard: record and enforce Node 20.x for `npm test` | 1 | Medium |
| Design-decision confirmation and recording: case-sensitive routing, the five-second shutdown bound, the removal of the two superseded files | 1.5 | Low |
| **Total** | **16** | Matches Remaining Hours in Section 1.2 and the Remaining Work value in Section 7. |

## 2.3 Hours Calculation

| Step | Value | Basis |
|---|---|---|
| Completed hours | 34h | Sum of the eight components in Section 2.1, each traced to the requirement set it delivers |
| Remaining hours | 16h | Sum of the six categories in Section 2.2, each traced to an open item recorded in Section 1.4 |
| Total project hours | 50h | 34h + 16h |
| Completion | 68% | (34 ÷ 50) × 100 = 68.0% |

Each remaining category is deliberate work, not padding. The suite asserts the success contract and the JSON 404 directly, and the green path of `PORT` handling, the startup line and the `SIGTERM` exit indirectly; it asserts nothing about `HEAD`, the query and body leniencies, the trailing slash, the other wrong methods, the `PORT` fallback, the listen-error handler or the `SIGINT` exit. The two in-repository documents contradict the shipped entry point, the pinned dependency carries a reachable advisory, the install is not reproducible below the direct pin, the runtime guard is wider than the test command supports, and three delivery decisions await ratification. Confidence is high for the component estimates, since all five delivered files are 110 lines or fewer and were read in full, and medium for the verification hours, which aggregate the acceptance runs rather than any single transcript.

# 3. Test Results

The suite was run on Node.js v20.20.2 with npm 10.8.2 from a clean install of the pinned dependencies. Every figure below is from that run.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
|---|---|---|---|---|---|---|
| HTTP success contract (`test/hello.test.js`) | `node:test` with global `fetch` | 1 | 1 | 0 | `src/app.js` 100% lines, 100% branches | The greeting's status, content type, content length and exact 11 bytes reach a real HTTP client unchanged. |
| Unmatched-request rule (`test/hello.test.js`) | `node:test` with global `fetch` | 2 | 2 | 0 | `src/app.js` 100% lines | An unknown path and a wrong method both receive the exact JSON 404 body, so the catch-all is terminal and does not swallow the route. |
| Entry point and process lifecycle (`test/server.test.js`) | `node:test` with `node:child_process` | 1 | 1 | 0 | `src/server.js` 82.93% lines, 83.33% branches | A spawned entry point honours `PORT=0`, prints the OS-assigned port it bound, answers `GET /hello`, and exits 0 on `SIGTERM`. |
| Whole package (`npm test` → `node --test test/`) | Node test runner | 4 | 4 | 0 | All files 90.36% lines, 84.85% branches, 72.73% functions | One command proves the router contract and the process contract together, exits 0, and returns on its own in about 220 ms with no unhandled rejection, no cancelled, skipped or todo test. |

`test/hello.test.js` alone reports 3 of 3 passing; `test/server.test.js` alone reports 1 of 1. There is no coverage gate in the project — the percentages above come from an explicitly requested coverage run of the same suite, not from a threshold the build enforces.

## Not Covered

The suite is fixed at exactly four tests by the specification, so eight contract behaviours and one startup guarantee are exercised by no automated test. Each was verified by hand at runtime, and each is a candidate for the first additions to the suite:

- **The 404 response's headers.** Both 404 tests assert the status and the exact body text only. A handler emitting the right JSON under the wrong content type, or with a different `Content-Length`, passes every test.
- **Implicit `HEAD /hello`.** The 200 with the same type and length and an empty body is an Express default no test asserts.
- **Query-string and request-body leniency.** That `/hello?x=1` still returns the greeting, and that a request body is never parsed, is verified only by hand.
- **The trailing slash.** `/hello/` matching the route is a documented leniency with no assertion.
- **Wrong methods other than `POST`.** `PUT`, `PATCH`, `DELETE` and `OPTIONS` on `/hello` reach the JSON 404 but only `POST` is asserted.
- **The invalid-`PORT` fallback.** The fallback return in `src/server.js:13` is unexecuted by the suite; every accepted and rejected `PORT` form was exercised by hand instead.
- **The listen-error handler.** `src/server.js:24-29` — the `EADDRINUSE` line, the other-error line and the non-zero exit — is unexecuted by the suite. `EADDRINUSE` was provoked by a second instance on a live port, and the other branch by a permission failure inside an isolated network namespace; both produced one stderr line and exit 1.
- **`SIGINT`.** The process test terminates its child with `SIGTERM` only; the `SIGINT` path was exercised by hand and exits 0 with the port released.
- **The startup line's single-line guarantee.** The process test recovers the port from that line, so its presence is implied, but nothing asserts that it is the only output or that exactly one line was printed; every manual boot was counted and compared.

Before release, a human should run the documented `curl` matrix against a booted instance — success, `HEAD`, query string, trailing slash, unknown path, wrong methods, case variant, second instance on the same port, then `SIGTERM` and `SIGINT` — or promote that matrix into the suite as Section 2.2 describes.

# 4. Runtime Validation & UI Verification

Every flow below was driven against a running instance of the delivered service, booted from the shipped entry point on a chosen port, and observed through a real HTTP client.

- ✅ **Start-up and readiness** — exactly one stdout line, `Listening on http://localhost:<port>`, zero bytes on stderr, and the announced port answering the first request immediately; a `PORT=0` run printed the OS-assigned port it bound and served on it.
- ✅ **Success path** — `GET /hello` returned 200, `text/plain; charset=utf-8`, `Content-Length: 11`, and an 11-byte body with no trailing newline (byte-identical to the literal, confirmed with a byte dump).
- ✅ **Implicit `HEAD`** — `HEAD /hello` returned 200 with the same content type and length and no body.
- ✅ **Lenient inputs** — `/hello?x=1` and `/hello/` both returned the greeting with 11 bytes, and a `POST /hello` carrying a JSON body was never parsed.
- ✅ **Unmatched requests** — 404 `application/json; charset=utf-8` with the exact 21-byte `{"error":"Not Found"}` for `/`, `/nope`, `/nope/deep`, `/hello/world`, `/HELLO`, `/Hello`, `/hElLo` and for `POST`, `PUT`, `PATCH`, `DELETE` and `OPTIONS` on `/hello`.
- ✅ **Port selection** — an explicit valid port was honoured, `PORT=0` reported and served on the OS-assigned port, and invalid values (`65536`, `3000abc`, `3e3`, `" 3000"`, `0x63`, `+3151`) fell back silently to 3000.
- ✅ **Startup failure diagnostics** — a second instance on a live port wrote exactly `Port <port> is already in use` to stderr, nothing to stdout, and exited 1 while the first instance kept serving; a permission failure on a privileged port inside an isolated network namespace wrote one stderr line (`listen EACCES: permission denied 0.0.0.0:80`) and exited 1 with no hang.
- ✅ **Shutdown** — `SIGTERM` and `SIGINT` each exited 0 with the port released: about 7 ms with no client attached, and about 5.0 s when a client held a half-open request, which is the bound the entry point enforces.
- ⚠ **Operator wrapper** — `npm start` serves the contract correctly, but it runs the entry point through a shell, so signalling the wrapper reports the shell's status rather than the service's. Signalling the entry point directly is the way to observe the exit code the contract fixes.
- ⚠ **Network reach** — the process binds IPv4 `0.0.0.0`, so a client that resolves `localhost` only to `::1` is refused; every runtime check above reached the service over IPv4.

**Never exercised at runtime.** There is no browser, page, form or visual surface to drive: the only caller the contract contemplates is a machine HTTP client, so no user-interface verification exists or applies. Also not exercised: a deployment behind a proxy, load balancer or TLS terminator; more than one instance sharing a port, which the service is designed to refuse; a client streamed slowly over minutes rather than held as a half-open request; and any host where the privileged-port failure could not be isolated. The conditional-request path (`If-None-Match` returning 304) was observed incidentally during probing and is framework behaviour the contract neither fixes nor forbids.

# 5. Compliance & Quality Review

## 5.1 Compliance Matrix

| Deliverable | Requirement it satisfies | Status | Progress | Evidence |
|---|---|---|---|---|
| `package.json` | Name, version, `private`, `main`, both scripts, `express` at exactly `4.19.2` as the only dependency, `engines.node` `">=20"`, no `type`, no `devDependencies` | ✅ Pass | 100% | Read field by field; install resolved the pinned version; `npm run` lists both scripts |
| Success contract — `GET /hello`, `HEAD`, query string, request body | 200, `text/plain; charset=utf-8`, `Content-Length: 11`, exact bytes, implicit `HEAD`, inputs ignored | ✅ Pass | 100% | `src/app.js:7-9`; asserted by `test/hello.test.js:19-25`; confirmed over the wire |
| Unmatched-request rule | One 404 rule: `application/json; charset=utf-8`, `{"error":"Not Found"}`, for every other path and every wrong method | ✅ Pass | 100% | `src/app.js:11-13`; two tests plus the full runtime matrix |
| Port resolution | `PORT` honoured as an integer in 0–65535, `0` delegated to the OS, everything else silently 3000 | ✅ Pass | 100% | `src/server.js:6-14`; accepted and rejected forms exercised at runtime |
| Startup announcement | Exactly one stdout line naming the bound port | ✅ Pass | 100% | `src/server.js:20`; one line and 36 bytes at every boot |
| Signal shutdown | `SIGINT` and `SIGTERM` close the server and exit 0 | ✅ Pass | 100% | `src/server.js:32-41`; both signals exit 0, port released |
| Failure diagnostics | `EADDRINUSE` names the port on stderr and exits 1; any other listen error reports its message and exits 1 | ✅ Pass | 100% | `src/server.js:23-30`; both branches provoked at runtime |
| npm surface | `npm start` runs the entry point; `npm test` runs the suite | ✅ Pass | 100% | `package.json:7-8`; both commands exercised |
| Test suite and pass bar | Exactly four tests, all passing, runner exits on its own, no unhandled rejection | ✅ Pass | 100% | `npm test` exit 0 with tests 4 / pass 4 / fail 0 / cancelled 0 / skipped 0 |
| Code conventions | CommonJS with no build step, the fixed style, comments only where the specification sanctions them | ✅ Pass | 100% | Single quotes, two-space indent, one trailing newline per file, no tabs or CR; comments only at `src/app.js:6`, `:15-16`, `src/server.js:16`; no TODO, stub or placeholder anywhere |
| Documentation position | No new documentation inside the deliverable, and nothing in the repository contradicting it | ⚠ Partial | 60% | The deliverable carries none as specified, but the two pre-existing documents under `blitzy/documentation/` still describe the removed server |
| Security posture | No body parser, one exact-pinned dependency, failed binds exit rather than serving in an unknown state, no secret anywhere | ✅ Pass with accepted exposures | 90% | 208-probe sweep clean; `X-Powered-By` present and no hardening headers, both as specified; advisories in the pinned version accepted by specification |

## 5.2 AAP & Rule Divergences and Gaps

No user-specified rules were provided for this project, so every entry below is measured against the specification for the work.

| # | What The AAP/Rule Required | What Was Delivered Instead | Why It Diverged | Impact | Remediation |
|---|---|---|---|---|---|
| D1 | The deliverable is exactly five named files, created in an empty working directory, and "nothing existing may be modified" | Five files created **and two pre-existing tracked files deleted** — `README.md` (120 lines) and the root `server.js` (14 lines), commit `638e066` | The checkout was not empty: it carried a legacy single-file service and the README documenting it, both contradicting the delivered contract; the planned path set included their removal | The legacy service no longer exists on the branch; nothing in the tree references it | Ratify or reverse the removal (0.5h) |
| D2 | The interface contract names no routing option and states only that `/hello/` keeps matching and strict routing stays off | `app.enable('case sensitive routing')` at `src/app.js:4`, so `/HELLO` reaches the JSON 404 instead of Express's default greeting | Express matches paths case-insensitively, so the stated "any path other than `/hello`" rule was false for case variants; the specification is silent on path case | Case-variant paths now 404; no test asserts either direction | Ratify as the intended contract, or remove and accept the default (0.5h) |
| D3 | Shutdown "closes the server and exits 0"; the latency of that shutdown is not fixed | `SHUTDOWN_TIMEOUT_MS = 5000` (`src/server.js:4`) and an unref'd `server.closeAllConnections()` timer (`:36`) | A client holding a half-open request delayed the exit ~11.5 s, long enough to reach SIGKILL; the mechanism and exit code are unchanged | In-flight requests longer than five seconds are cut; nothing in the suite asserts the bound | Confirm the value against the deployment grace period (0.5h) |
| D4 | `express@4.19.2` is the only runtime dependency, exact-pinned, with no dev dependencies | Delivered as specified, with that version's advisories left in place — fourteen records, one reachable through query parsing | Changing the version would break a literal the specification fixes; only a plan change settles it | Moderate denial-of-service exposure on a publicly bound service | Decide whether to raise the pin and re-verify (3h) |
| D5 | `node_modules/` and `package-lock.json` are npm artefacts, never hand-written and not deliverables | No lockfile is committed and no `.gitignore` exists, so generated artefacts show as untracked in any checkout | The delivery instructions forbid committing either, and the five-file enumeration forbids adding a `.gitignore` | The 67-package transitive tree re-resolves per install; installs can differ below the direct pin | Add a `.gitignore` and decide the lockfile policy (1.5h) |
| D6 | Documentation is out of scope: no README or guide is added, and none is required | Two pre-existing documents (`blitzy/documentation/Project Guide.md`, `Technical Specifications.md`) were left describing the removed single-file server, ~220 stale lines between them | They sit outside the five-file enumeration and nothing in the scope required touching them | The repository's own prose instructs `node server.js`, a `127.0.0.1:3000` bind and a `Hello, World!` response that no longer exist | Refresh both documents to the shipped contract (4h) |
| D7 | The suite is exactly four tests; the specification names no additional test | Eight contract behaviours have no automated assertion, and `src/server.js:13` and `:24-29` are unexecuted by the suite | The four-test cap is explicit in the specification, so extra tests would themselves have been a divergence | A regression in those paths leaves `npm test` green | Decide whether to keep the cap or extend the suite (5h) |
| D8 | `engines.node` is `">=20"` and `scripts.test` is `node --test test/` | Delivered exactly as specified, so `npm test` discovers the suite only on Node 20; on Node 22 the directory argument fails with `MODULE_NOT_FOUND` | Both literals are specified and neither may be changed without a plan change | An operator on a newer major sees a red suite for correct code | Record and enforce Node 20.x for the test command (1h) |

**D1 — removal of two pre-existing files.** Two tracked files that predated this work were removed: `README.md` (120 lines) and the root `server.js` (14 lines), in commit `638e066`. The specification for this work described the working directory as empty and allowed only the five named files to be created, yet the checkout carried a legacy single-file service that bound `127.0.0.1:3000` and answered every method and path with `Hello, World!`, plus a README documenting it. Both contradicted the delivered contract, and `package.json` now points `main` and `start` at `src/server.js`. Decide whether the removal stands; nothing in the tree references either file.

**D2 — case-sensitive routing.** `app.enable('case sensitive routing')` at `src/app.js:4` is a setting the specification never names, and it changes what the router answers: `/HELLO` and `/Hello` now fall through to the JSON 404 instead of returning the greeting, which is Express's default. Without the line the unmatched-request rule was not true for case variants, so it closes a gap between the stated rule and framework behaviour. No test asserts either direction. Confirm the intent — exact-case matching, as delivered — and record it, or remove the line and accept the default.

**D3 — the five-second shutdown bound.** `SHUTDOWN_TIMEOUT_MS = 5000` and the `closeAllConnections()` timer at `src/server.js:36` bound how long shutdown may wait. The specification fixes the mechanism — close the server, then exit 0 — and the exit code, not the latency. Without a bound, a client holding an incomplete request kept the process alive for roughly 11.5 seconds, long enough for a termination grace period to expire and produce exit 137. With the bound, a request in flight longer than five seconds is cut. Confirm the value against the deployment's grace period; a shorter or longer bound would satisfy the contract equally.

**D4 — advisories in the pinned dependency.** The dependency is pinned at exactly `express@4.19.2`, a version the specification fixes, and that version's tree carries published advisories: fourteen records, of which `qs` 6.11.0 (GHSA-6rw7-vpxm-498p / CVE-2025-15284) is reachable through the query parsing Express performs on every request, bounded by a `parameterLimit` of 1000; the other thirteen are unreachable as used. Remediation means moving to a release that clears them — npm reports `express@4.22.3` — which no code change can do without departing from the fixed version. Decide whether to raise the pin and re-run the seven criteria against the new tree.

**D5 — reproducibility and generated artefacts.** No `.gitignore` exists and no lockfile is committed: both are generated artefacts that the specification and the delivery instructions exclude, so `express@4.19.2` reproduces exactly while its 67-package transitive tree re-resolves on each install. Two installs months apart can therefore differ below the direct dependency, and an advisory can arrive without a repository diff to review. `git status` in a working checkout shows both artefacts as untracked. Decide whether to add a `.gitignore` and commit a lockfile — a plan change, since the manifest is specified without one.

**D6 — stale in-repository documentation.** `blitzy/documentation/Project Guide.md` and `blitzy/documentation/Technical Specifications.md` remain in the repository and still describe the removed single-file service: `node server.js` as the run command, a hardcoded `127.0.0.1:3000` bind, a `Hello, World!` answer to every method and path, and the statement that no `package.json` exists. They sit outside the five-file enumeration this work was scoped to, so they were left untouched, and roughly 220 lines across them now contradict the shipped entry point. A reader needs them refreshed to the `/hello` contract, `PORT` and `npm test`.

**D7 — contract behaviours with no assertion.** The suite is fixed at exactly four tests by the specification, which is why several stated behaviours have no assertion: the 404 pair's `Content-Type` and `Content-Length`, implicit `HEAD`, query-string and body leniency, the trailing slash, `PUT`/`PATCH`/`DELETE`/`OPTIONS`, the invalid-`PORT` fallback at `src/server.js:13`, the listen-error handler at `src/server.js:24-29`, and the `SIGINT` exit. A coverage run shows `src/server.js` at 82.93% lines with exactly those regions unexecuted, so a regression in them would leave `npm test` green. Decide whether to keep the cap or extend the suite.

**D8 — the runtime guard is wider than the test command.** `engines.node` is `">=20"`, a literal the specification fixes, while `scripts.test` is `node --test test/`, which discovers the suite only on Node 20: on Node 22 the directory argument fails with `MODULE_NOT_FOUND` before any test runs, although the service itself is unaffected. Both literals are specified, so neither can change without a plan change, and an operator whose default runtime is newer sees a red suite for correct code. Record and enforce Node.js 20.x for `npm test`, or widen the engine range together with the test command.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|---|---|---|---|---|---|
| `qs` 6.11.0 (GHSA-6rw7-vpxm-498p / CVE-2025-15284) is reachable through the query parsing Express performs on every request, bounded by a `parameterLimit` of 1000 | Security | Medium | Medium on an untrusted network | Raise the pin to `express@4.22.3` on the next revision and re-run the seven criteria; until then keep the service behind a proxy that bounds request rate and query size | Open — accepted by the fixed pin |
| Half the stated contract has no automated assertion (404 headers, `HEAD`, leniencies, trailing slash, non-POST methods, invalid-`PORT` fallback, listen-error handler, `SIGINT`) | Technical | Medium | Medium — a change in those paths keeps the suite green | Extend the suite as Section 2.2 describes; until then run the documented `curl` matrix on every change | Open |
| Exit after a failed bind relies on the event loop draining (`process.exitCode = 1`, `src/server.js:29`); a long-lived handle added before `listen` would turn a failed bind into a hang | Technical | Low | Low | Keep the entry point handle-free, or call `process.exit(1)` explicitly after writing the diagnostic | Open |
| The service binds `0.0.0.0` with no TLS, authentication, CORS, rate limiting or request timeout | Security | Medium, by design | Low — two constant bodies, no state, no identity, no write path | Place a proxy or network policy in front; the exposure is the specification's stated deployment model | Accepted |
| A mismatched dependency tree between installs, because no lockfile is committed | Integration | Medium | Medium | Commit a lockfile under a plan change, or record the drift as accepted; re-run the suite after any install | Open |
| `engines.node` `">=20"` admits releases on which `npm test` fails to discover the suite (`MODULE_NOT_FOUND` on Node 22) while the service is unaffected | Operational | Low | High on a host whose default runtime is newer | Pin Node.js 20.x for the test command in any pipeline or supervisor; treat a newer major as a harness change, not a code change | Open |
| A termination grace period shorter than about six seconds produces SIGKILL (137) for a client holding a half-open request, and a signal in the first ~87 ms of startup exits 143 before handlers exist | Operational | Low | Low | Set the grace period above the five-second bound; treat a startup-window exit as fail-fast rather than a fault | Open |
| Two in-repository documents still describe the removed single-file server (`blitzy/documentation/`) | Operational | Low | High that a new reader is misled | Refresh both documents to the shipped contract | Open |

# 7. Visual Project Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Hours Breakdown
    "Completed Work (34h)" : 34
    "Remaining Work (16h)" : 16
```

| Remaining work by priority | Hours | Share of remaining |
|---|---|---|
| High | 12 | 75% |
| Medium | 2.5 | 15.6% |
| Low | 1.5 | 9.4% |
| **Total** | **16** | **100%** |

| Status measure | Value |
|---|---|
| Acceptance criteria met | 7 of 7 |
| Functional requirements implemented | 10 of 10 |
| Delivered files | 5 of 5 |
| Version-control change | 5 files added, 2 superseded files removed |
| Suite result | 4 of 4 passing |
| Line coverage of the router | 100% |
| Line coverage of the entry point | 82.93% |

# 8. Summary & Recommendations

The service is delivered and working. Five files implement the whole contract: `package.json` pins `express` at exactly `4.19.2` with no dev dependencies, `src/app.js` answers `GET /hello` and the implicit `HEAD` with the byte-exact greeting and sends every other request to a terminal JSON 404, `src/server.js` owns the port, the startup line, the failure diagnostics and the signal shutdown, and two test files prove both halves — the router contract in process, and the entry point as a spawned child. All seven acceptance criteria were reproduced against the shipped tree: the byte-level success response, the JSON 404 for an unknown path and for a wrong method, the manifest, the four-test pass bar, the reachable entry point, and the port-in-use diagnostic with exit 1.

Against a 50-hour scope, 34 hours are complete and 16 remain — **68% complete**, measured on the same hours basis throughout this document. The gap is not unfinished product behaviour: every functional, non-functional, manifest and lifecycle requirement is implemented and was exercised. What remains is release hardening. The suite asserts the greeting and the JSON 404 directly, and the green path of port handling, the startup line and the `SIGTERM` exit indirectly; implicit `HEAD`, the query and body leniencies, the trailing slash, the other wrong methods, the `PORT` fallback, the listen-error handler and the `SIGINT` exit are asserted nowhere, so widening the assertions is the first priority rather than changing the code. Two pre-existing documents inside the repository still describe the removed single-file server and will send a new reader to a file that no longer exists. The dependency is pinned by specification to a version whose query parsing carries one reachable advisory, which is a decision for whoever owns the dependency policy rather than a code fix.

The critical path to production is short and independent of any code change: assert the uncovered contract behaviours, refresh the two documents, decide the dependency pin and re-run the seven criteria if it moves, then close the reproducibility and runtime guards. The three delivery decisions awaiting ratification — case-sensitive routing, the five-second shutdown bound, and the removal of the two superseded files — cost minutes each and remove the last ambiguity about intent.

Production readiness: the service is fit to run behind a proxy for its stated purpose, a proof-of-concept endpoint with two constant responses. It binds every interface with no auth, TLS, rate limiting or request timeout, all of which the specification excludes by design, so network-layer controls belong in front of it. Readiness is rated **conditional**: fully functional and exercised, with those hardening actions outstanding.

| Success measure | Result |
|---|---|
| Acceptance criteria reproduced | 7 of 7 |
| Suite | 4 tests, 4 passed, 0 failed, exit 0 |
| Line coverage | 90.36% overall; 100% router, 82.93% entry point |
| Functional requirements asserted directly | 2 of 10 — the greeting and the JSON 404 rule |
| Open items | 8, none of them an acceptance criterion |
| Completion | 34 of 50 hours, 68% |

# 9. Development Guide

## 9.1 System Prerequisites

- **Node.js 20.x** — required, not merely recommended. The suite is invoked as `node --test test/`, which discovers the tests on Node 20 and fails on newer majors with `Cannot find module '<checkout>/test'`. Check with:

```bash
node --version   # must report v20.x
npm --version    # 10.x
```

- **npm** — used only to install the single dependency and to run the two scripts.
- No database, message broker, cache, container runtime or global package is needed. Installation pulls 68 packages (`express@4.19.2` and its dependencies) and nothing else.

## 9.2 Environment Setup

From the repository root:

```bash
npm install
```

The install resolves `express` to exactly `4.19.2` from the manifest. `node_modules/` and `package-lock.json` are generated artefacts and are not part of the deliverable, so a fresh checkout must run this step before the suite will start; the repository carries no `.gitignore`, so both show as untracked.

No environment file is read. The only environment variable the service uses is `PORT`, and it is optional.

## 9.3 Application Startup

```bash
npm start                 # listens on the default port 3000
PORT=8080 npm start       # listens on 8080
PORT=0 npm start          # lets the operating system choose a free port
```

`npm start` runs `node src/server.js`. Startup prints exactly one line and nothing else:

```text
Listening on http://localhost:3000
```

The port in that line is the port actually bound, which differs from the requested value when `PORT=0` or when the requested value is not a plain integer in 0–65535 (in which case the service falls back to 3000 silently). Read the line rather than trusting the value you asked for. Running `node src/server.js` directly gives the same behaviour without npm's script banner, which is useful when checking exit codes.

## 9.4 Verification Steps

```bash
npm test                                  # whole suite
node --test test/hello.test.js            # router contract only: 3 tests
node --test test/server.test.js           # entry point only: 1 test
node --check src/app.js src/server.js     # syntax check, no execution
```

A passing run reports:

```text
# tests 4
# pass 4
# fail 0
# cancelled 0
# skipped 0
```

The runner must return on its own; a lingering child or server is a failure. There is no coverage threshold to satisfy.

## 9.5 Example Usage

With the service running on port 3000:

```bash
curl -i http://localhost:3000/hello
```

```text
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 11
ETag: W/"b-e1AsOh9IyGCa4hLN+2Od7jlnP14"
Date: ...

Hello world
```

The body has no trailing newline, so the shell prompt returns on the same line. `Date`, `ETag`, `Connection` and `Keep-Alive` vary per run and are not part of the contract.

```bash
curl -s http://localhost:3000/hello | wc -c          # 11
curl -I http://localhost:3000/hello                  # 200, same type and length, no body
curl -s "http://localhost:3000/hello?x=1"            # query string ignored: Hello world
curl -s http://localhost:3000/hello/                 # trailing slash matches: Hello world
curl -i http://localhost:3000/nope                   # 404 application/json; charset=utf-8
curl -i -X POST http://localhost:3000/hello          # 404 with the same JSON body
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/HELLO   # 404
```

The 404 body is exactly `{"error":"Not Found"}` — 21 bytes — for every path other than `/hello` and every method other than `GET` and `HEAD`.

Starting a second instance on a port already in use prints one line on stderr and exits 1 without touching the first:

```bash
PORT=3000 node src/server.js     # in a second shell
# Port 3000 is already in use
echo $?                          # 1
```

## 9.6 Stopping the Service

`Ctrl-C` in the foreground shell sends `SIGINT`. To signal the process directly — the way to observe the exit code the contract fixes, because npm reports its shell's status instead:

```bash
node src/server.js & PID=$!
kill -TERM "$PID"; wait "$PID"; echo "exit=$?"    # exit=0
```

Both `SIGINT` and `SIGTERM` close the server and exit 0. Shutdown is immediate when no client is attached and bounded at five seconds when a client holds an incomplete request.

## 9.7 Troubleshooting

| Symptom | Cause | Resolution |
|---|---|---|
| `Cannot find module '<checkout>/test'`, one test reported failing, exit 1 | The suite is running on Node 21 or newer, where `node --test <directory>` no longer resolves the directory | Run on Node 20.x; do not change `scripts.test` |
| `Port 3000 is already in use`, exit 1 | Another process holds the default port | Set `PORT` to a free port, or stop the other process |
| The service starts on 3000 although a different port was requested | The requested value is not a plain integer in 0–65535, so the documented fallback applied silently | Pass an integer string, and read the port from the startup line |
| A client connecting to `localhost` is refused while `curl` from the same host works | The process binds IPv4 `0.0.0.0`; a resolver returning only `::1` is refused | Connect to `127.0.0.1` or the host's IPv4 address |
| `kill` on `npm start` reports a non-zero status although the service shut down cleanly | npm runs the entry point through a shell, so the shell's status is reported | Signal the `node src/server.js` process directly |
| A conditional request returns 304 with no body | Express sends an `ETag` and honours `If-None-Match`; the contract neither fixes nor disables it | Request without the header, or ignore the 304 |
| `npm test` fails on a pristine checkout | Dependencies are not installed, and `node_modules/` is not committed | Run `npm install` first |

# 10. Appendices

## Appendix A — Command Reference

| Command | Purpose | Expected result |
|---|---|---|
| `npm install` | Install the pinned dependency | Exit 0; `node_modules/` and `package-lock.json` created, untracked |
| `npm start` | Run the service via the script | One line, `Listening on http://localhost:<port>` |
| `PORT=8080 npm start` | Run on a chosen port | The line names 8080 |
| `PORT=0 npm start` | Run on an OS-assigned port | The line names the assigned port |
| `node src/server.js` | Run the entry point without npm's banner | Same behaviour; exit codes observable directly |
| `npm test` | Run the whole suite | Exit 0; tests 4, pass 4, fail 0 |
| `node --test test/hello.test.js` | Router contract only | tests 3, pass 3 |
| `node --test test/server.test.js` | Entry point only | tests 1, pass 1 |
| `node --test --experimental-test-coverage test/` | Coverage of the same suite | Per-file percentages and uncovered line numbers |
| `node --check <file>` | Syntax check without executing | Exit 0, no output |
| `curl -i http://localhost:3000/hello` | Success contract | 200, `text/plain; charset=utf-8`, `Content-Length: 11`, `Hello world` |
| `curl -I http://localhost:3000/hello` | Implicit `HEAD` | 200, same headers, no body |
| `curl -i http://localhost:3000/nope` | Unmatched path | 404, `application/json; charset=utf-8`, `{"error":"Not Found"}` |
| `curl -i -X POST http://localhost:3000/hello` | Wrong method | 404 with the same JSON body |
| `kill -TERM <pid>` | Clean shutdown | Exit 0, port released |

## Appendix B — Port Reference

| Port | Meaning |
|---|---|
| `3000` | Default when `PORT` is absent, empty, or not a plain integer in 0–65535 |
| `0` | Delegates port selection to the operating system; the bound port appears in the startup line |
| `1`–`65535` | Used as given when `PORT` is a plain integer string |
| Any port already bound | Startup writes `Port <port> is already in use` to stderr and exits 1 |
| Ephemeral range (operating-system chosen) | Used by the test suite: the router tests bind port 0, and the process test spawns the entry point with `PORT=0` |

## Appendix C — Key File Locations

| Path | Role |
|---|---|
| `package.json` | Manifest: scripts, the exact `express` pin, the Node engine constraint |
| `src/app.js` | Router: `GET /hello` with the explicit content type, and the terminal JSON catch-all |
| `src/server.js` | Entry point: port resolution, `0.0.0.0` bind, listening line, listen-error diagnostics, signal shutdown, all behind the `require.main` guard |
| `test/hello.test.js` | Three HTTP integration tests over an ephemeral-port server |
| `test/server.test.js` | One process-level test that spawns the entry point and terminates it |
| `blitzy/documentation/` | Two pre-existing documents that still describe the removed single-file server (see Section 5.2) |

## Appendix D — Technology Versions

| Component | Version | Role |
|---|---|---|
| Node.js | 20.x (verified on 20.20.2) | Runtime, test runner, global `fetch`, `node:child_process` |
| npm | 10.8.2 | Installation and the two scripts |
| Express | 4.19.2, exact-pinned | Routing, implicit `HEAD`, computed `Content-Length`, JSON serialisation |
| `node:test` | Built into Node 20 | Test runner with `before`/`after` hooks |
| `node:assert/strict` | Built into Node 20 | Assertions |
| `node:child_process`, `node:events`, `node:path` | Built into Node 20 | Spawning the entry point and awaiting its events |

## Appendix E — Environment Variable Reference

| Variable | Required | Accepted values | Default | Effect |
|---|---|---|---|---|
| `PORT` | No | A plain integer string in 0–65535 (`0` delegates to the operating system) | `3000` | The port the server attempts to bind; the startup line always reports the port actually bound, and any value outside the accepted form falls back to 3000 silently |

No other environment variable is read, and no configuration file, `.env` loader or logging framework exists.

## Appendix F — Glossary

| Term | Meaning |
|---|---|
| Terminal catch-all | The last middleware registered, which answers every request no route matched; it never calls `next()` |
| Implicit HEAD | Express serving `HEAD` from a registered `GET` route, returning the same headers and no body |
| Bound port | The port the server actually bound; for `PORT=0` it is chosen by the operating system and reported on the startup line |
| Half-open request | A connection whose request headers were never completed, which holds the server open until the client finishes or the shutdown bound cuts it |
| Byte-exact body | The response body compared byte for byte, so a trailing newline or a JSON wrapper would be a change |
| Listening-line seam | The agreement between the line `src/server.js` prints and the pattern `test/server.test.js` matches, which is what lets the test recover the OS-assigned port |
| Pass bar | Exit 0 with four tests, four passes, nothing failed, cancelled, skipped or todo, no unhandled rejection, and the runner returning on its own |
