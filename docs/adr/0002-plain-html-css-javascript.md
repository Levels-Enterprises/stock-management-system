# 0002. Plain HTML, CSS and JavaScript, with the rules in one tested module

Date: 21 December 2026. Status: Accepted.

## Context

The prototype must be quick to change after client feedback and easy for any developer to read. The 001-fragrance project uses plain HTML, CSS and JavaScript with no build step, and that has worked.

## Decision

- No framework and no build step. The files in `site/` are what the browser runs.
- Every business rule (expiry status, recall matching, variance, two-person rule) lives in `site/js/logic.js` as pure functions with no page or storage access, tested offline with Node's built-in test runner.
- Page content is built with `site/js/dom.js`, which never uses `innerHTML` for data.

## Options considered

- **React with Vite**: better for a large production front end, but adds a build and many dependencies for a prototype.
- **Rules mixed into the page code**: quicker to write, but untestable and impossible to reuse on the server.

## Consequences

- The only development dependency is ESLint; the site itself has none.
- `logic.js` can move to the server in phase 3 unchanged, so the rules the client accepts are the rules that run in production.
