# 0001. The prototype is a static site on GitHub Pages

Date: 21 December 2026. Status: Accepted.

## Context

Midnight Crew Group needs a prototype they can open on any device, click through and share with prospective retail partners, before any money is spent on servers. Hosting must be free. The Levels-Enterprises organisation is on GitHub's free plan, where GitHub Pages serves only public repositories.

## Decision

Publish the prototype as a static site on GitHub Pages, deployed by a GitHub Actions workflow from `main` only. The demo keeps its data in the visitor's browser (`localStorage`).

## Options considered

- **Cloudflare Pages** (used by 001-fragrance): free and can send security headers, but adds an account and settings outside GitHub. Good choice for production front ends; revisit in ADR 0006.
- **A server with a database now**: real sign-in, but costs money and time before the client has agreed the scope.
- **Screenshots or a slide deck**: cheaper, but the client cannot try the flows.

## Consequences

- Free, and every change is deployed through the same pull request checks.
- No server, so no real sign-in and no shared data. The banner says so on every page.
- GitHub Pages cannot send most security headers; accepted for the prototype in the threat model.
- The repository must be public (ADR 0003).
