# Project plan

**Project:** Retail Stock Management Platform
**Client:** Midnight Crew Group (Pty) Ltd
**Delivery:** Levels Enterprises
**Status:** Phase 1, prototype for client review
**Last updated:** 21 December 2026

This plan follows the usual project management structure (the Project Management Institute's PMBOK approach): a charter, scope with a work breakdown structure, phases with approval gates, roles, risks and a sign-off. The detailed scope is in [WBS.md](WBS.md); the process diagrams are in [FLOWCHARTS.md](FLOWCHARTS.md).

---

## 1. Why this project exists

Retailers lose money and put shoppers at risk when expired or recalled stock stays on the shelf. In many stores the checks are on paper, so it is hard to prove who checked what, and head office cannot see across branches. Midnight Crew Group wants to offer retailers a subscription platform that fixes this.

## 2. Goal of the current phase

Give Midnight Crew Group a working prototype they can click through, share with prospective retail partners, and either accept or send back with changes. Accepting the prototype (gate G1) is the decision that releases the design and build phases.

## 3. Scope

### In scope

| Module | What it does |
|---|---|
| Expiry tracking | Lists every batch with its expiry date and status (expired, within 3 days, within 7 days, in date) |
| Product recalls | Head office issues a recall by product and batch; every store holding it sees what to remove; head office tracks until zero |
| Stock verification | Department counts compared with the system; differences above a tolerance go to a manager |
| Staff accountability | Two-person authorisation and an activity log that cannot be edited |
| Management reporting | Value at risk by department, stock written off by reason, CSV export |
| Multi-store monitoring | Head office view of every branch side by side |
| Partner pages | The questions a retailer asks a supplier (business, product, compliance, delivery, pricing, responsibility, references, contracts) |

### Out of scope for the prototype

Real sign-in, a server or database, connections to point-of-sale or stock systems, notifications, offline use, payments and billing. Each is planned in later phases (see the WBS).

### Prototype limits the client should know

- Data lives only in the browser of the person using the demo. Nothing is sent anywhere.
- The "Signed in as" menu is a role switcher for demonstration. It is not security.
- All stores, products, batches and people are made up.

## 4. Phases and approval gates

| Phase | Output | Gate | Who signs the gate |
|---|---|---|---|
| 0. Initiation | Repository, plan, WBS, flowcharts, ADRs | - | Levels Enterprises |
| 1. Prototype | Working demo and partner pages on GitHub Pages | **G1** prototype accepted | Midnight Crew Group |
| 2. Design | Data model, sign-in and roles, hosting choice, data protection impact assessment, integration scope | **G2** independent architecture and security review passed | Levels Enterprises reviewer |
| 3. Build minimum viable product (MVP) | Server, database with access rules, real sign-in, staging environment | **G3** client accepts on staging | Midnight Crew Group |
| 4. Pilot | One live store, training, baseline measures | **G4** pilot results reviewed, live security check, production audit passed | Both |
| 5. Production rollout | Stores added in waves | **G5** sign-off per wave | Midnight Crew Group |
| 6. Support | Service level agreement, monthly report, improvements | Monthly review | Both |

Dates for phases 2 to 6 are set after G1, once the client has confirmed the scope. They are not guessed here.

## 5. Roles (RACI: responsible, accountable, consulted, informed)

| Activity | Levels Enterprises | Midnight Crew Group | Pilot retailer |
|---|---|---|---|
| Prototype and partner pages | R, A | C | - |
| Company facts on partner pages (registration, B-BBEE, pricing) | C | R, A | - |
| Business rules (expiry windows, tolerance, roles) | R | A | C |
| Security and data protection design | R, A | C | I |
| Legal confirmation of obligations | C | A (appoints legal adviser) | I |
| Pilot store selection and training | C | A | R |
| Production go-live | R | A | C |

## 6. Decisions the client must make at G1

The full list, with the demo screen for each, is in [CLIENT_SIGN_OFF.md](CLIENT_SIGN_OFF.md). In short: expiry warning windows, count tolerance, roles and who may authorise, departments, what goes on the partner pages, and pricing.

## 7. Main risks

| Risk | Effect | Response |
|---|---|---|
| Partner pages are shared before the placeholders are filled | A retailer sees missing facts | The pages mark each gap clearly; do not share widely until Midnight Crew Group supplies the facts |
| Rules in the prototype are taken as secure | False sense of security | Banner on every page; ADR 0004 moves every rule to the server in phase 3 |
| Staff personal information mishandled in production | POPIA breach, loss of trust | Data protection impact assessment in phase 2; data processing agreement with each retailer; minimum data |
| Retailer systems differ widely | Integration delays | Integrations scoped per client after G1, never promised in general |
| Poor connectivity or load-shedding in store | Counts cannot be submitted | Offline counting planned for phase 3 |
| Public repository exposes client information | Commercial or personal data leak | Only demo data and public facts in the repository; contracts and prices kept elsewhere (ADR 0003) |

## 8. How quality and security are kept

- Every change goes through a pull request with automated checks (lint, tests, dependency audit, secret scan, CodeQL) before it can merge to `main`.
- Rules that affect stock, money or access have tests.
- An independent review before any production release, and a live security check after each deploy.
- Details: [CONTRIBUTING.md](../CONTRIBUTING.md), [SECURITY.md](../SECURITY.md), [THREAT_MODEL.md](THREAT_MODEL.md), [COMPLIANCE.md](COMPLIANCE.md).
