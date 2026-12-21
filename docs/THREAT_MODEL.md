# Threat model

Two systems are covered: the **prototype** that is live today (a static site on GitHub Pages) and the **production platform** planned for phase 3. Threats use the STRIDE headings: spoofing, tampering, repudiation, information disclosure, denial of service and elevation of privilege. Each threat names its control and how the control is tested.

## Assets

| Asset | Where | Value to an attacker |
|---|---|---|
| Staff personal information (names, roles, activity) | Production database | Identity data, POPIA breach |
| Stock, write-off and recall records | Production database | Fraud: hide theft as "expired", hide an unremoved recall |
| The activity log | Production database | Erasing evidence of who did what |
| Retailer commercial data (stock values) | Production database | Competitor intelligence |
| The public site's integrity | GitHub Pages | Defacement, a phishing page under the client's name |
| The repository and its pipeline | GitHub | Planting code that reaches production |

## Trust boundaries

```mermaid
flowchart LR
    subgraph Browser["Untrusted: user's browser"]
        UI[Pages and demo]
    end
    subgraph GH["GitHub"]
        REPO[Repository, protected main]
        CI[Actions: CI, security, Pages deploy]
        PAGES[GitHub Pages]
    end
    subgraph Prod["Production, phase 3"]
        API[Server: every rule enforced here]
        DB[(Database with row-level access rules)]
    end
    DEV[Developer] -->|pull request| REPO
    REPO --> CI --> PAGES
    UI -->|HTTPS| PAGES
    UI -.->|HTTPS, signed-in session| API
    API --> DB
```

## Prototype (live now)

| STRIDE | Threat | Control | Test |
|---|---|---|---|
| Tampering | Text typed into the demo (batch, reason) runs as script (cross-site scripting) | All page content built with `textContent` through `site/js/dom.js`, never `innerHTML`; content security policy allows scripts from the site only | Browser check entering `<script>` and `<img onerror>` into a recall renders text only; CodeQL on every pull request |
| Tampering | An exported CSV runs a spreadsheet formula | Cells starting with `= + - @` are prefixed | `tests/logic.test.js` (CSV test); REP-3 |
| Tampering | Malicious code merged into the site | Protected `main`, pull requests with required checks, Actions pinned to commit SHAs, Dependabot | Branch protection settings; workflow review |
| Spoofing | The demo role switcher mistaken for real sign-in | Banner on every page; [ADR 0004](adr/0004-two-person-rule-enforced-on-server.md) | Manual check at G1 |
| Information disclosure | Client contracts, prices or real data committed to a public repository | [ADR 0003](adr/0003-public-repository-demo-data-only.md); Gitleaks over the full history; secret scanning with push protection | Security workflow on every pull request |
| Tampering | Another site on the shared `levels-enterprises.github.io` origin (every Pages site in the organisation shares it) writes to the demo's browser storage | Saved state is checked against the demo's shape before use and replaced with fresh demo data if it does not fit; all text is set safely, so injected values cannot run | Browser check with a damaged saved state |
| Information disclosure | Clickjacking or framing of the site | GitHub Pages cannot send a framing header; the site has no actions with real effect | Accepted risk for the prototype (below) |

## Production platform (phase 3 design)

| STRIDE | Threat | Control | Test |
|---|---|---|---|
| Spoofing | Shared or stolen logins | Individual accounts; multi-factor sign-in for managers and head office; session expiry | Sign-in tests; live security check |
| Tampering | A clerk writes off stock to hide theft | Two-person rule enforced on the server and in database rules; write-off value reports per person | Server tests for ACC-1; database policy tests |
| Repudiation | "I did not authorise that" | Append-only activity log; the database refuses update and delete on it; time from the server, not the device | Database test that update and delete fail |
| Information disclosure | A store sees another store's data | Row-level access rules keyed on the user's store; head office checked by role | Tests that query as each role (MSM-2) |
| Information disclosure | Personal information leaked | Minimum data; encryption in transit and at rest; secrets only in the host's secret store | Live security check; secret scan |
| Denial of service | Too many requests stop stores working | Host rate limits; offline counting so a store can keep working | Load test before rollout waves |
| Elevation of privilege | A clerk calls the authorise endpoint directly | Every rule checked on the server, never only in the page | Server tests calling endpoints as each role |

## Accepted risks (prototype only)

| Risk | Why accepted |
|---|---|
| GitHub Pages cannot send HTTP security headers (HSTS is set by GitHub for `github.io`; framing and permissions policies cannot be set) | The prototype holds no real data and performs no real actions. The content security policy is set in a `meta` tag instead. Production will be hosted where every header can be set. |
| Business rules run in the browser and can be changed by the visitor | Only the visitor's own demo data is affected. |
