# Contributing

## Setup

You need Node.js 20 or later and git.

```bash
git clone git@github.com:Levels-Enterprises/stock-management-system.git
cd stock-management-system
make install     # ESLint and the pre-commit hooks
make dev         # the site on http://localhost:8000
```

ES modules do not load from `file://`, so open the site through `make dev`, not by double-clicking.

## Every change

1. Branch from `main`: `feature/...`, `fix/...` or `docs/...`.
2. Change the code. Any rule about stock, money, dates or who may do what goes in `site/js/logic.js` with a test in `tests/`.
3. Run `make check` (lint, tests, dependency audit, secret scan).
4. Update `CHANGELOG.md` under Unreleased, and `docs/` if a decision or requirement changed (a changed decision gets a new ADR).
5. Open a pull request using the template. `main` is protected; the checks must pass.
6. After merge, the Pages workflow deploys. Check the live site.

## Rules for the code

- Build page content with `h()` from `site/js/dom.js`. Never put data into `innerHTML`.
- No inline scripts, inline event handlers or style attributes: the content security policy blocks them.
- Money in whole cents; dates as `YYYY-MM-DD` calendar days.
- Only made-up data in this repository (ADR 0003).

## Rules for the writing

British English. No contractions. Spell out each acronym the first time it appears on a page. Plain hyphens, never long dashes.

## Commit messages

An imperative subject under 72 characters, then a body that says why. One concern per commit.

## The shared page header

Each partner page carries its own copy of the header and footer. When you change the navigation, change it in every `site/*.html` file and in `site/demo/index.html`.
