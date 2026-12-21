# Security policy

## Reporting a vulnerability

**Do not open a public issue.** Report privately through GitHub: **Security > Report a vulnerability** on this repository. Include what you found, how to reproduce it, and what an attacker could do with it.

| Step | Target time |
|---|---|
| Acknowledgement | 3 working days |
| First assessment and severity | 7 working days |
| Fix for a critical or high issue | 14 days, or a documented mitigation sooner |

You will be credited in the advisory unless you ask not to be.

## In scope

- The prototype at https://levels-enterprises.github.io/stock-management-system/
- Everything in this repository, including the GitHub Actions workflows
- Script injection through anything typed into the demo, and unsafe content in exported CSV files
- Any client information, secret or real personal information found in the repository or its history

## Out of scope

- Changing the demo's rules in your own browser: the prototype runs its rules in the browser by design and affects only your own demo data (see [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md))
- Missing HTTP headers that GitHub Pages cannot send
- Denial of service by volume

## How the project is protected

- **Every pull request** runs ESLint, the tests, `npm audit`, a Gitleaks scan of the full history and CodeQL. `main` is protected: nothing merges unless they pass.
- **Supply chain:** GitHub Actions are pinned to commit SHAs; Dependabot proposes updates weekly; the security checks also run weekly.
- **Content:** the demo builds every page element with `textContent`, and a content security policy allows scripts and styles from the site only.
- **Data:** the repository holds made-up demo data only ([ADR 0003](docs/adr/0003-public-repository-demo-data-only.md)).

## Supported versions

Only the current `main` branch, which is what GitHub Pages serves.
