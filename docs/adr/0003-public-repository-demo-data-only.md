# 0003. Public repository holding demo data and public facts only

Date: 21 December 2026. Status: Accepted (Peter Manda chose a public repository so that GitHub Pages stays free).

## Context

A public repository can be read by anyone, including its full history. The client's contracts, prices, certificates and any real retailer or staff data must never be in it.

## Decision

- The repository holds code, planning documents and made-up demo data only.
- Contracts, pricing schedules, certificates and client correspondence are kept outside this repository (for example in a private repository or the company's document store).
- Partner pages show placeholders for company facts until the client supplies them, and certificates are shared privately, never published.
- Real retailer names are not used in the demo or on the pages, so nothing suggests a relationship that does not exist.
- Gitleaks scans the full history on every pull request; GitHub secret scanning with push protection is on.

## Consequences

- Free Pages hosting and open review of the code.
- Anyone can copy the code; the licence (see `LICENSE`) reserves all rights so that copying is not permitted.
- If the client later wants the code private, the options are a paid GitHub plan or moving hosting; this record would then be superseded.
