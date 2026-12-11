# Homepage Load Test

A load test with k6 over HTTPS: 1000 users visit the homepage of a public web application within 15 seconds. Response time is measured before, during and after the load.

- **Script:** [load-test.js](load-test.js)
- **Results:** [results/summary.txt](results/summary.txt) (k6 summary of the run), [results/responses.txt](results/responses.txt) (captured HTTP/S responses)

## How to run

Install [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/), then run this from the repository root:

```bash
k6 run performance-tests/load-test.js
```

The summary is written to `performance-tests/results/summary.txt`. Run the command from the repository root, because k6 resolves this path from the folder it is started in.

To test another site:

```bash
k6 run -e BASE_URL=https://example.com -e PAGE_TEXT="Example" performance-tests/load-test.js
```

## 1. The application under test

**QuickPizza** (`https://quickpizza.grafana.com`) is a demo application that Grafana Labs hosts publicly for load-testing practice. Load testing it is allowed. A production site owned by someone else could treat this traffic as an attack.

From the captured responses, the application:

- is served only over HTTPS, using HTTP/2
- sits behind an AWS Application Load Balancer (the `AWSALB` cookies)
- has a small homepage: 2,847 bytes of HTML, with the content filled in by JavaScript

## 2. The test in detail

### Tool and protocol

**k6** is an open-source load-testing tool. Test scripts are written in JavaScript, and each virtual user (VU) sends real HTTP/S requests. It was chosen because:

- it works at the HTTP/S protocol level, as the task requires, instead of driving a browser
- it can produce a fixed number of arrivals per second, which is how "1000 users in 15 s" is built
- it breaks every request down into DNS, TCP connect, TLS handshake, waiting time (time to first byte, TTFB) and download time

### What one virtual user does

Each iteration is one homepage visit:

1. `GET https://quickpizza.grafana.com/` with `Accept: text/html`
2. Three checks on the response:
   - the status is `200`
   - the `Content-Type` is `text/html`
   - the body contains the text `QuickPizza`, which shows the real page came back and not an error page
3. Records the response time in the metric for the current phase

`noVUConnectionReuse: true` makes every visit open a new TCP and TLS connection, and k6 clears cookies between iterations. So every visit behaves like a **first-time visitor**: no reused connection and no session cookie.

### Timeline: four scenarios in one run (~55 s)

```
time (s)   0 ─────── 15    20 ─────── 35    40 ─────── 55
baseline   ██████████
load                       ██████████   1000 users (~67/s)
probe                      ██████████   1 user/s
recovery                                    ██████████
```

| Scenario | When | Traffic | What it measures |
|---|---|---|---|
| `baseline` | 0–15 s | 1 visit per second | Response time **before** the load |
| `load` | 20–35 s | **1000 visits in 15 s** | The load itself, and what those 1000 users experience |
| `probe` | 20–35 s | 1 visit per second, alongside `load` | Response time **during** the load, for an ordinary visitor |
| `recovery` | 40–55 s | 1 visit per second | Response time **after** the load: does the app return to normal? |

The `baseline`, `probe` and `recovery` scenarios send the same request at the same rate. This makes "before" and "during" an equal comparison. The only thing that changes is the 1000 users running in the background.

### How "1000 users in 15 seconds" is built

```js
executor: "constant-arrival-rate",
rate: 200, timeUnit: "3s",   // 66.7 new users per second
duration: "14999ms",
preAllocatedVUs: 1000, maxVUs: 1000,
```

The `constant-arrival-rate` executor starts new users on a fixed schedule, **whatever the server's response time is**. That models real visitors, who keep arriving even when the site slows down. A "closed" model, where a fixed number of looping users wait for each response, would send less traffic as the server slowed, and so would hide the slowdown.

1000 users ÷ 15 s = 66.7 per second, written as 200 every 3 s so the count is exact. The duration is 14.999 s because an iteration due at exactly 15.000 s would be visit number 1001. The result shows `visits_load: 1000`.

"1000 users" here means 1000 **arrivals** over 15 s, not 1000 users connected at the same moment. Each visit takes about 0.5 s, so about 33 users are active at any moment (66.7 arrivals/s × ~0.48 s). The run peaked at 33 active VUs. This matches how real traffic works: visitors arrive, load the page and leave. Starting 1000 users in the same instant would test a different scenario (a spike), not "1000 visits in 15 seconds".

### Metrics

| Metric | Meaning |
|---|---|
| `rt_<phase>` | **Server response time:** from the request being sent to the last byte received (k6 `http_req_duration`) |
| `full_<phase>` | **Full visit time:** the above, plus DNS lookup, TCP connect and TLS handshake. Closer to what a new visitor waits for |
| `homepage_errors` | Share of visits that failed any check |

### Pass/fail thresholds

| Threshold | Meaning | Result |
|---|---|---|
| `homepage_errors: rate<0.01` | Fewer than 1% of visits fail | ✅ 0.00% |
| `rt_load: p(95)<1000` | 95% of the 1000 visits get a response in under 1 s | ✅ 164 ms |
| `rt_probe: p(95)<1000` | An ordinary visitor also gets a response in under 1 s while the load runs | ✅ 162 ms |

## 3. Results

Test run on 8 December 2026, from one machine, against `quickpizza.grafana.com`.

### Server response time (request sent → last byte received)

| Phase | Visits | Min | Avg | Median | p95 | Max |
|---|---:|---:|---:|---:|---:|---:|
| Before load (single user) | 15 | 158 ms | 160 ms | 160 ms | 163 ms | 167 ms |
| During load (single user) | 15 | 157 ms | 160 ms | 160 ms | 162 ms | 162 ms |
| During load (all 1000 users) | 1000 | 156 ms | 160 ms | 160 ms | 164 ms | 182 ms |
| After load (single user) | 15 | 158 ms | 160 ms | 159 ms | 162 ms | 163 ms |

### Full visit time (adds DNS + TCP + TLS)

| Phase | Visits | Min | Avg | Median | p95 | Max |
|---|---:|---:|---:|---:|---:|---:|
| Before load (single user) | 15 | 479 ms | 494 ms | 485 ms | 532 ms | 625 ms |
| During load (single user) | 15 | 477 ms | 482 ms | 482 ms | 487 ms | 488 ms |
| During load (all 1000 users) | 1000 | 473 ms | 482 ms | 481 ms | 490 ms | 511 ms |
| After load (single user) | 15 | 480 ms | 486 ms | 485 ms | 492 ms | 493 ms |

**Errors:** 0 of 1,045 requests failed. All 3,135 checks passed.

### Where the time goes (average of all requests)

| Stage | Time |
|---|---:|
| TCP connect | 158 ms |
| TLS handshake | 163 ms |
| Waiting for first byte (TTFB) | 160 ms |
| Download of the 2.8 KB body | 0.1 ms |
| **Total** | **~482 ms** |

## 4. Did the load test affect response time?

**No measurable impact.**

- The median response time was **160 ms before** the load, **160 ms during** it for the probe user, and **160 ms** across all 1000 users.
- The p95 was 163 ms before the load and 162 ms during it for the probe user. That 1 ms difference is within the normal variation between requests.
- Response times after the load matched those before it (median 159 ms). There was nothing to recover from.
- No errors and no timeouts occurred. The slowest of the 1000 visits took 182 ms.
- The full visit time was even slightly *higher* before the load (p95 532 ms, max 625 ms). That comes from the very first request, which paid for an uncached DNS lookup: its connection setup took up to 464 ms, against an average of 322 ms. It is not caused by the application.

**Why the application was not affected:**

1. **The time is network latency, not server work.** A TCP connect costs one network round trip, and it took 158 ms. The time to first byte, also one round trip, took 160 ms. So the server spends close to **0 ms** producing the homepage. The rest is the distance between the test machine and the AWS servers.
2. **The load was light for this setup.** 67 requests per second for a 2.8 KB static page is little work for a server behind an AWS load balancer. An application built for load-testing practice is meant to take much more.
3. **The homepage is static.** It does no database or API work. The pizza recommendations load later, from JavaScript, through API calls that this test does not make.

**Limits of this test:**

- All traffic came from **one machine and one IP address**. Real users come from many networks, and a CDN or firewall may treat traffic from a single IP differently.
- Only the HTML document was requested. A browser would also download CSS, JavaScript and images and call the API, so a real visit causes more requests than one.
- The test shows that this load had no impact. It does not show where the breaking point is. A **stress test**, which raises the arrival rate step by step until response times climb or errors appear, would answer that.

## 5. What response time is optimal for a modern web application?

There is no single number. Common targets are:

| Measure | Good | Needs improvement | Poor | Source |
|---|---|---|---|---|
| Server response (TTFB) | ≤ 200 ms (ideal), ≤ 800 ms | 800 ms – 1.8 s | > 1.8 s | Google web.dev |
| Largest Contentful Paint (main content visible) | ≤ 2.5 s | 2.5 – 4 s | > 4 s | Google Core Web Vitals |
| Interaction to Next Paint (response to a click) | ≤ 200 ms | 200 – 500 ms | > 500 ms | Google Core Web Vitals |
| API response (typical internal target) | p95 < 200–300 ms | | > 1 s | Industry practice |

Human perception limits (Jakob Nielsen) explain these targets:

- **0.1 s** feels instant
- **1 s** keeps the user's flow of thought
- **10 s** is the limit of the user's attention

Users judge an application by its **slowest responses**, not its average. That is why targets use percentiles (p95, p99): the p95 is the time that 1 in 20 users waits longer than.

**This application against those targets:**

- The server response p95 of **164 ms under load** meets the ≤ 200 ms target.
- The full first visit (~480 ms with connection setup) is well under 1 s.
- The 1 s threshold in this test was set high on purpose, to catch real degradation and not network noise. A p95 under 500 ms would also have passed.

## 6. Analysis of HTTP/S responses

The responses were captured with `curl` on 8 December 2026 (raw output in [results/responses.txt](results/responses.txt)). Each line ends with a timing breakdown. In curl, the `tcp`, `tls` and `ttfb` values are **cumulative** from the start of the request.

### Response 1: `GET /` (the homepage tested)

```
HTTP/2 200
content-type: text/html; charset=utf-8
content-length: 2847
set-cookie: AWSALB=...; Expires=...; Path=/
set-cookie: AWSALBCORS=...; ...; SameSite=None; Secure
vary: Origin
dns=0.095s  tcp=0.251s  tls=0.410s  ttfb=0.568s  total=0.568s
```

- **`200 OK` over HTTP/2.** The request succeeded, and HTTP/2 lets a browser load all the page's files over one connection.
- **`content-length: 2847`:** a very small HTML page. It is a single-page application: the HTML is a shell, and JavaScript builds the content.
- **`AWSALB` / `AWSALBCORS` cookies:** set by the AWS load balancer for **sticky sessions**, which send a user back to the same backend server. `AWSALBCORS` repeats it with `SameSite=None; Secure` so it also works in cross-site requests. The plain `AWSALB` cookie has no `Secure` or `HttpOnly` flag.
- **Timing:** DNS took 95 ms (not cached yet), TCP connect 156 ms, TLS 159 ms and server response 158 ms. Downloading the body took under 1 ms. Over half of the 568 ms is connection setup, which a returning visitor with an open connection would skip.
- **Missing headers:** there is no `cache-control`, so browsers and CDNs get no caching instructions. There is also no `strict-transport-security` (HSTS) and no `content-security-policy`.

### Response 2: `GET http://` (plain HTTP, port 80)

```
curl: (28) Failed to connect to quickpizza.grafana.com port 80 after 5005 ms: Timeout was reached
```

- Port 80 is not answered at all. There is no `301` redirect to HTTPS, and the connection times out.
- A user who types the address without `https://`, on a browser that does not try HTTPS first, waits until the connection times out and sees an error. The usual practice is to answer on port 80 with a `301 Moved Permanently` to the HTTPS address and to send an HSTS header.

### Response 3: `GET /does-not-exist`

```
HTTP/2 404
content-type: text/plain; charset=utf-8
content-length: 19
x-content-type-options: nosniff

404 page not found
```

- The status code is correct. A missing page returns `404`, not a `200` with an error message (a "soft 404"), so search engines and monitoring tools can tell it is an error.
- The body is a plain-text message (the default of Go's HTTP server), not a styled error page with links back to the site.
- `x-content-type-options: nosniff` appears **only on this response**. It tells the browser not to guess the content type. It belongs on every response.

### Response 4: `GET /images/pizza.png` (static image)

```
HTTP/2 200
content-type: image/png
content-length: 25156
accept-ranges: bytes
dns=0.004s  tcp=0.159s  tls=0.321s  ttfb=0.479s  total=0.637s
```

- DNS now takes 4 ms instead of 95 ms because the address is cached.
- This is the only response where downloading the body takes noticeable time: 158 ms (637 − 479) for 25 KB. A modern format (WebP or AVIF) would make the file several times smaller.
- `accept-ranges: bytes` means the server supports range requests, so an interrupted download can resume.
- There is no `cache-control` or `etag` header, so the browser may download the same image again on every visit. Static files like this are usually cached for a long time.

### Response 5: `GET` JavaScript file

```
HTTP/2 200
content-type: text/javascript; charset=utf-8
content-length: 83
```

- The correct `content-type` for JavaScript.
- At 83 bytes it is a small loader that pulls in the rest of the code. The timing (ttfb 491 ms) is the same as the homepage's, which confirms that static files cost only network time.

### Response 6: `POST /api/pizza` without authentication

```
HTTP/2 401
content-type: application/json
content-length: 34

{"error":"authentication failed"}
```

- `401 Unauthorized` is the correct status for a request without credentials, and the error is returned as JSON, which a client application can parse.
- Strictly, the HTTP standard expects a `401` to include a `WWW-Authenticate` header that says how to authenticate. This response does not have one.
- **The slowest response captured:** the server took **367 ms** (ttfb 694 ms − tls 327 ms), against ~160 ms for static files. This request reaches the application code instead of a static file, so it does real work. A load test of the API, not just the homepage, would show more of the server's real capacity.

### Summary of findings

| Finding | Severity | Response |
|---|---|---|
| Port 80 does not answer; no redirect to HTTPS | Medium | 2 |
| No HSTS or Content-Security-Policy headers | Medium | all |
| No `cache-control` on static files | Low (performance) | 1, 4, 5 |
| `x-content-type-options: nosniff` only on the 404 | Low | 3 |
| `AWSALB` cookie has no `Secure` / `HttpOnly` flag | Low | all |
| `401` has no `WWW-Authenticate` header | Info | 6 |
| Correct status codes (200, 401, 404), HTTP/2 | ✅ Good | all |

## 7. Conclusion

- The test sent **1000 homepage visits in 15 seconds** over HTTPS, with **0% errors**.
- Response time was the same **before (160 ms), during (160 ms) and after (159 ms)** the load. The load had **no measurable impact**.
- The application meets modern response-time targets: server response p95 under 200 ms and a full first visit under 0.5 s.
- About two thirds of a first visit's time is TCP and TLS connection setup, not server work. HTTP/2 connection reuse, caching headers and a CDN would help users more than server capacity would.
- To find the application's actual limit, the next step would be a **stress test**: raise the arrival rate in steps (for example 100, 250 and 500 users per second) and watch for the point where p95 rises or errors appear.
