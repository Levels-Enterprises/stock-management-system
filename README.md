# Retail Stock Management Platform

A subscription platform that helps retailers keep expired and recalled stock off their shelves, verify stock counts, and prove who checked and authorised each step, from one store to a national chain. Built by Levels Enterprises as a prototype for client review.

**Prototype:** https://levels-enterprises.github.io/stock-management-system/
**Working demo:** https://levels-enterprises.github.io/stock-management-system/demo/
**Give feedback:** https://levels-enterprises.github.io/stock-management-system/feedback.html

> This is a prototype for client review. The demo uses made-up stores, products and people, keeps its data only in your browser, and has no real sign-in. See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for what comes next.

## What it does

| Module | What it does |
|---|---|
| Expiry tracking | Every batch with its expiry date and status: expired, within 3 days, within 7 days, in date |
| Product recalls | Head office names the product and batches; every store holding them sees what to remove; head office tracks each store to zero |
| Stock verification | Department counts against the system; differences above a tolerance go to a manager |
| Staff accountability | Two-person rule: whoever records a removal or count cannot authorise it; an activity log of every action |
| Management reporting | Value at risk by department, stock written off by reason, CSV export |
| Multi-store monitoring | Head office sees every branch side by side |

The site also has partner pages answering the questions a retailer asks a new supplier: business, platform, compliance, delivery capacity, pricing, social responsibility, references, and contracts and support.

The **Feedback page** is the client's review sheet as a phone-friendly form: Accept or Needs a change for each question, notes on any page (every page has a **Suggest a change** button), and one button that sends everything as a WhatsApp message.

## Quick start

```bash
git clone git@github.com:Levels-Enterprises/stock-management-system.git
cd stock-management-system
npm ci          # ESLint only; the site has no dependencies
make dev        # http://localhost:8000
make check      # lint, tests, dependency audit, secret scan
```

## How it is built

```
site/                 The static site GitHub Pages serves
  index.html ...      Partner pages
  demo/index.html     The working demo
  css/style.css       Design tokens and all styles
  js/logic.js         Every business rule, pure functions, tested
  js/app.js           Demo screens
  js/dom.js           Safe element builder and CSV export
  js/demo-data.js     Made-up demo data
  feedback.html       The client's review form
  js/signoff-items.js The review questions (also in docs/CLIENT_SIGN_OFF.md)
  js/feedback.js      Builds the WhatsApp message, tested
tests/                Offline tests for the business rules
docs/                 Plan, WBS, flowcharts, requirements, compliance, threat model, ADRs, sign-off
.github/              CI, security, CodeQL, Pages deploy, Dependabot, templates
```

Plain HTML, CSS and JavaScript with no build step ([ADR 0002](docs/adr/0002-plain-html-css-javascript.md)). The rules live in one module so they can move to the server unchanged in the production phase ([ADR 0004](docs/adr/0004-two-person-rule-enforced-on-server.md)).

## Planning documents

| Document | For |
|---|---|
| [Project plan](docs/PROJECT_PLAN.md) | Phases, approval gates, roles and risks |
| [Work breakdown structure](docs/WBS.md) | The whole scope, broken into deliverables |
| [Flowcharts](docs/FLOWCHARTS.md) | Each process, the delivery gates and the change process |
| [Requirements](docs/REQUIREMENTS.md) | Roles, requirements and acceptance tests |
| [Compliance plan](docs/COMPLIANCE.md) | South African laws and the data protection design |
| [Threat model](docs/THREAT_MODEL.md) | Assets, threats, controls and tests |
| [Decisions](docs/adr/README.md) | Architecture decision records |
| [Client sign-off](docs/CLIENT_SIGN_OFF.md) | The review sheet for gate G1 |

## Engineering standards

| Area | How |
|---|---|
| Changes | Branches and pull requests; `main` is protected |
| Checks on every pull request | ESLint, tests on Node 20 and 22, `npm audit`, Gitleaks over the full history, CodeQL |
| Supply chain | Actions pinned to commit SHAs; Dependabot weekly |
| Page safety | No `innerHTML` for data (enforced by ESLint); content security policy; CSV formula guard |
| Deploy | GitHub Pages from `main` only, after lint and tests, with a smoke test and the build number in the footer |
| Security reports | Private, see [SECURITY.md](SECURITY.md) |

## Licence

All rights reserved. See [LICENSE](LICENSE).
