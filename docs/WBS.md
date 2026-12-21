# Work Breakdown Structure: Retail Stock Management Platform

**Repository:** https://github.com/Levels-Enterprises/stock-management-system
**Last updated:** 21 December 2026, from the client's concept images and partner question list, [PROJECT_PLAN.md](PROJECT_PLAN.md), [REQUIREMENTS.md](REQUIREMENTS.md), [FLOWCHARTS.md](FLOWCHARTS.md), the ADRs and the first commits. No issues or pull requests exist yet.
**Method:** deliverable-based WBS following the PMBOK definition and the 100% Rule (see workbreakdownstructure.com)

## Scope statement

The project delivers a subscription platform that helps retailers keep expired and recalled stock off their shelves, verify stock counts and prove who checked and authorised each step, across one store or many. It is built by Levels Enterprises for the client, who will offer it to retailers. The current phase delivers a working prototype and partner pages on GitHub Pages for the client to accept or change (gate G1); later phases are held as planning packages until G1 confirms the scope.

**In scope:** the prototype and partner pages; requirements and design; the production platform; quality and security assurance; legal and data protection work; hosting and operations; the pilot and rollout; project management.
**Out of scope:** the client's own sales and marketing to retailers; contracts and pricing decisions (supplied by the client, kept outside this repository); hardware for stores; changes to retailers' own point-of-sale or stock systems (only the connection to them is in scope, per client).

## The WBS

Status: **Done** (with evidence) · **In progress** · **Planned** · **Planning package** (scope known, detail not yet)

- **1 Project management**
  - 1.1 Project plan with phases, gates, roles and risks - Done
  - 1.2 Work breakdown structure - Done
  - 1.3 Client sign-off record for G1 - In progress
  - 1.4 Sign-off records for G3 and G5 - Planning package
  - 1.5 Progress reports to the client - Planning package
- **2 Prototype**
  - **2.1 Partner pages**
    - 2.1.1 Nine pages answering the partner question groups - Done
    - 2.1.2 Company facts for the placeholders - Planned (client)
  - **2.2 Working demo**
    - 2.2.1 Expiry tracking screen - Done
    - 2.2.2 Product recall screen - Done
    - 2.2.3 Stock count screen - Done
    - 2.2.4 Approvals screen with the two-person rule - Done
    - 2.2.5 Activity log screen - Done
    - 2.2.6 Reports screen with CSV export - Done
    - 2.2.7 Head office all-stores screen - Done
  - 2.3 Business rule module with tests - Done
  - 2.4 Demo data set - Done
  - 2.5 Design system (tokens, components, responsive layout) - Done
  - 2.6 Prototype revisions from client feedback - Planning package
  - 2.7 Feedback page with WhatsApp sending - Done
- **3 Requirements and design**
  - 3.1 Requirements with acceptance tests - Done (prototype level)
  - 3.2 Flowcharts - Done
  - 3.3 Architecture decision records - In progress (ADR 0006 still proposed)
  - 3.4 Production data model and access rules - Planning package
  - 3.5 Data protection impact assessment - Planning package
  - 3.6 Integration specification per client - Planning package
- **4 Production platform** - Planning package
  - 4.1 Sign-in, accounts and roles - Planning package
  - 4.2 Server application programming interface (API) with server-side rules - Planning package
  - 4.3 Database with row-level access rules and append-only log - Planning package
  - 4.4 Production front end for the six modules - Planning package
  - 4.5 Offline stock counting - Planning package
  - 4.6 Notifications - Planning package
  - 4.7 Retailer system connections - Planning package
- **5 Quality and security assurance**
  - 5.1 Offline test suite for the business rules - Done
  - 5.2 Continuous integration and security workflows - Done
  - 5.3 Threat model - Done (prototype; production section is a design)
  - 5.4 Repository protections (protected main, scanning, private reporting) - Done
  - 5.5 Independent review records (pre-commit, CTO-level audit per release) - In progress
  - 5.6 Live security check reports - In progress
  - 5.7 Server and database access tests, load test - Planning package
- **6 Legal and data protection**
  - 6.1 Compliance plan - Done (planning level)
  - 6.2 Legal adviser's confirmation of obligations - Planned (client)
  - 6.3 Operator agreement and data processing terms - Planning package
  - 6.4 Privacy notice for staff - Planning package
- **7 Hosting and operations**
  - 7.1 GitHub Pages hosting for the prototype - Done
  - 7.2 Staging environment - Planning package
  - 7.3 Production environment - Planning package
  - 7.4 Monitoring, backups and restore test - Planning package
  - 7.5 Support process and SLA reporting - Planning package
- **8 Pilot and rollout**
  - 8.1 Pilot store plan and baseline measures - Planning package
  - 8.2 Training material per role - Planning package
  - 8.3 Pilot results report - Planning package
  - 8.4 Rollout wave plans - Planning package

```mermaid
flowchart TD
  P["Retail Stock Management Platform"]
  P --> E1["1 Project management"]
  P --> E2["2 Prototype"]
  P --> E3["3 Requirements and design"]
  P --> E4["4 Production platform"]
  P --> E5["5 Quality and security assurance"]
  P --> E6["6 Legal and data protection"]
  P --> E7["7 Hosting and operations"]
  P --> E8["8 Pilot and rollout"]
  E1 --> E11["1.1 Plan"] & E12["1.2 WBS"] & E13["1.3 G1 sign-off"] & E14["1.4 G3, G5 sign-off"] & E15["1.5 Reports"]
  E2 --> E21["2.1 Partner pages"] & E22["2.2 Working demo"] & E23["2.3 Rule module"] & E24["2.4 Demo data"] & E25["2.5 Design system"] & E26["2.6 Revisions"] & E27["2.7 Feedback page"]
  E3 --> E31["3.1 Requirements"] & E32["3.2 Flowcharts"] & E33["3.3 ADRs"] & E34["3.4 Data model"] & E35["3.5 DPIA"] & E36["3.6 Integrations"]
  E4 --> E41["4.1 Sign-in"] & E42["4.2 Server API"] & E43["4.3 Database"] & E44["4.4 Front end"] & E45["4.5 Offline"] & E46["4.6 Notifications"] & E47["4.7 Connections"]
  E5 --> E51["5.1 Tests"] & E52["5.2 CI"] & E53["5.3 Threat model"] & E54["5.4 Repo protections"] & E55["5.5 Reviews"] & E56["5.6 Security checks"] & E57["5.7 Access and load tests"]
  E6 --> E61["6.1 Compliance plan"] & E62["6.2 Legal confirmation"] & E63["6.3 Operator agreement"] & E64["6.4 Privacy notice"]
  E7 --> E71["7.1 Pages"] & E72["7.2 Staging"] & E73["7.3 Production"] & E74["7.4 Monitoring, backups"] & E75["7.5 Support"]
  E8 --> E81["8.1 Pilot plan"] & E82["8.2 Training"] & E83["8.3 Pilot report"] & E84["8.4 Waves"]
```

## WBS Dictionary

Owners follow the RACI table in [PROJECT_PLAN.md](PROJECT_PLAN.md#5-roles-raci-responsible-accountable-consulted-informed). "Peter Manda" is Levels Enterprises' developer and the repository's code owner. No estimates are given: none have been agreed.

### 1 Project management

| Field | Entry |
|---|---|
| Type | Control account |
| Owner | Peter Manda |
| Description | The plan, this WBS, gate sign-off records and progress reports. Not the client's internal approvals. |
| Deliverables | `docs/PROJECT_PLAN.md`, `docs/WBS.md`, `docs/CLIENT_SIGN_OFF.md`, later gate records and reports |
| Acceptance criteria | Client signs each gate record; WBS kept current after each milestone |
| Milestones | G1 after client review of the prototype; later dates set after G1 |
| Risks | Placeholders shared before filled: do not share widely until 2.1.2 is done |
| Status | In progress |

### 2 Prototype

| Field | Entry |
|---|---|
| Type | Control account |
| Owner | Peter Manda (client owns 2.1.2) |
| Description | Static site on GitHub Pages: partner pages and a demo with made-up data held in the browser. No server, no real sign-in. |
| Deliverables | `site/` |
| Acceptance criteria | Client marks every line of `CLIENT_SIGN_OFF.md` sections A and D; tests and CI pass |
| Milestones | Live on GitHub Pages; G1 |
| Risks | Role switcher mistaken for security: banner on every page, ADR 0004 |
| Status | Done for the first version; 2.1.2 and 2.6 open |

### 3 Requirements and design

| Field | Entry |
|---|---|
| Type | Control account |
| Owner | Peter Manda; client accountable for business rules |
| Description | What the platform must do and how it will be built. Not the build itself (4). |
| Deliverables | `docs/REQUIREMENTS.md`, `docs/FLOWCHARTS.md`, `docs/adr/`, data model, DPIA, integration specifications |
| Acceptance criteria | G2: independent architecture and security review passed |
| Milestones | After G1 |
| Risks | Retailer systems differ: integrations scoped per client, never in general |
| Status | In progress |

### 4 Production platform

| Field | Entry |
|---|---|
| Type | Planning package |
| Owner | Peter Manda |
| Description | Known: the six modules with real sign-in, server-side rules and a database with store isolation. Not yet known: hosting (ADR 0006), number of stores, integrations. |
| Acceptance criteria | Every requirement marked MVP in `REQUIREMENTS.md` passes its acceptance test on staging; G3 |
| Milestones | After G2 |
| Status | Planning package |

### 5 Quality and security assurance

| Field | Entry |
|---|---|
| Type | Control account |
| Owner | Peter Manda |
| Description | Tests, automated checks, threat model, repository protections, independent reviews and live security checks, for every phase |
| Acceptance criteria | Required checks pass on every pull request; audit passed before every push to `main` and every production deploy |
| Risks | Rules enforced only in a browser: server and database tests in 5.7 |
| Status | In progress |

### 6 Legal and data protection

| Field | Entry |
|---|---|
| Type | Control account |
| Owner | Client accountable (appoints the legal adviser); Peter Manda responsible for 6.1 and the technical controls |
| Description | Confirmation of legal duties and the documents they require. Not legal advice from Levels Enterprises. |
| Deliverables | `docs/COMPLIANCE.md`, adviser's confirmation, operator agreement, privacy notice |
| Acceptance criteria | Adviser's written confirmation before G4 |
| Risks | Cross-border hosting under POPIA: decided with 3.4 and ADR 0006 |
| Status | In progress |

### 7 Hosting and operations

| Field | Entry |
|---|---|
| Type | Control account |
| Owner | Peter Manda |
| Description | Where each version runs and how it is kept running |
| Acceptance criteria | 7.1: smoke test in `pages.yml` passes after each deploy. Later: staging checked end to end; restore test passed |
| Status | In progress |

### 8 Pilot and rollout

| Field | Entry |
|---|---|
| Type | Planning package |
| Owner | Client accountable; pilot retailer responsible for store staff |
| Description | Known: one pilot store, baseline and results measures (listed on the References page), waves after. Not yet known: which retailer and store. |
| Acceptance criteria | G4 and G5 signed |
| Status | Planning package |

### Work packages

| Code | Owner | Deliverable | Acceptance criteria | Evidence | Status |
|---|---|---|---|---|---|
| 1.1 | Peter Manda | Project plan | Read and accepted by the client at G1 | `docs/PROJECT_PLAN.md` | Done |
| 1.2 | Peter Manda | WBS | Checklist in the WBS skill passed | this file | Done |
| 1.3 | Client | G1 sign-off sheet, completed | Every line marked, signed | `docs/CLIENT_SIGN_OFF.md` (blank) | In progress |
| 2.1.1 | Peter Manda | `site/index.html` and eight partner pages | One page per question group in the client's list; placeholders marked | `site/*.html` | Done |
| 2.1.2 | Client | Facts for items C1 to C11 | No "To be supplied" box left | `docs/CLIENT_SIGN_OFF.md` section C | Planned |
| 2.2.1 to 2.2.7 | Peter Manda | Demo screens | Flows A1 to A9 in the sign-off sheet work; browser check shows no errors | `site/demo/`, `site/js/app.js` | Done |
| 2.3 | Peter Manda | `site/js/logic.js` | Its offline tests in `tests/logic.test.js` pass in CI on Node 20 and 22 | `tests/logic.test.js` | Done |
| 2.4 | Peter Manda | `site/js/demo-data.js` | Made up only; dates relative to today | ADR 0003 | Done |
| 2.5 | Peter Manda | `site/css/style.css` | Checked at 2560 and 390 pixels wide | ADR 0005 | Done |
| 2.6 | Peter Manda | Revised prototype | Client's change requests closed | - | Planning package |
| 2.7 | Peter Manda | `site/feedback.html`, Suggest a change on every page | Every sign-off question answerable on a phone; the WhatsApp message carries every change, note (including one typed but not added) and fact (tests); the long-message fallback still to be tried on a real phone | `tests/feedback.test.js`, ADR 0007 | Done |
| 3.1 | Peter Manda | Requirements | Each has an ID and acceptance test | `docs/REQUIREMENTS.md` | Done (prototype level) |
| 3.2 | Peter Manda | Flowcharts | Each process matches a demo screen | `docs/FLOWCHARTS.md` | Done |
| 3.3 | Peter Manda | ADRs 0001 to 0007 | Index current | `docs/adr/` | In progress |
| 5.1 | Peter Manda | Rule tests | Cover expiry, recall, variance, two-person rule, store visibility | `tests/` | Done |
| 5.2 | Peter Manda | Workflows | Actions pinned to SHAs; run on every pull request | `.github/workflows/` | Done |
| 5.3 | Peter Manda | Threat model | Each threat has control and test | `docs/THREAT_MODEL.md` | Done |
| 5.4 | Peter Manda | Protected `main`, secret scanning, Dependabot, private reporting | Settings confirmed through the GitHub API | Secret scanning with push protection, Dependabot alerts and updates, and private reporting on since 21 December 2026; `main` protected with six required checks, administrators included, since 21 December 2026 | Done |
| 5.5 | Peter Manda | Review records | Independent review before commit; CTO-level audit before each push to `main` | - | In progress |
| 5.6 | Peter Manda | Live security check report | Findings fixed or accepted | - | In progress |
| 6.1 | Peter Manda | Compliance plan | Adviser review in 6.2 | `docs/COMPLIANCE.md` | Done (planning level) |
| 6.2 | Client | Adviser's written confirmation | Received before G4 | - | Planned |
| 7.1 | Peter Manda | GitHub Pages site | Smoke test passes; build number in footer | https://levels-enterprises.github.io/stock-management-system/ live with build 576f3b7; deploy run 50811397786 passed | Done |

## 100% Rule check

- **1 Project management:** plan, WBS, the three client gate records and reports are all the management outputs the plan names.
- **2 Prototype:** partner pages, the demo screens, the rules they run on, their data, their styling, the feedback page and the revisions are everything in `site/`.
- **3 Requirements and design:** requirements, process flows, decisions, data model, privacy assessment and integration specifications are every design output named for gate G2.
- **4 Production platform:** sign-in, server, database, front end, offline counting, notifications and connections cover every requirement marked MVP or Later.
- **5 Quality and security assurance:** tests, pipelines, threat model, repository settings, reviews, live checks and production-level tests are every assurance activity in the plan and the engineering standard.
- **6 Legal and data protection:** plan, adviser confirmation, agreement and notice are every legal output in `COMPLIANCE.md`.
- **7 Hosting and operations:** prototype hosting, staging, production, monitoring with backups, and support are every environment and operation in the plan.
- **8 Pilot and rollout:** pilot plan, training, pilot report and wave plans are phases 4 and 5 of the plan.
- **Found but not yet placed:** nothing.

## Change log

| Date | Change | Why |
|---|---|---|
| 21 December 2026 | WBS created | Project initiation, with the prototype built |
| 21 December 2026 | 7.1 Done; 5.4 evidence added | First deploy passed its smoke test; repository security settings switched on |
| 21 December 2026 | 2.7 added and Done; 5.4 Done; client name replaced by a placeholder | Peter shares the prototype on WhatsApp and asked that the client not be named (ADR 0007) |
