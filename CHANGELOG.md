# Changelog

All notable changes are recorded here, following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Feedback page: every sign-off question as Accept or Needs a change, notes on any page, company facts and an overall decision, sent as one WhatsApp message. A Suggest a change button on every page opens it with that page selected.
- Working demo: expiry tracking, product recalls, stock counts, two-person authorisation, activity log, reports with CSV export, and a head office view of all stores.
- Partner pages answering the questions a retailer asks a supplier, with placeholders for facts the client supplies.
- Business rules in one module with offline tests.
- Planning: project plan, work breakdown structure, flowcharts, requirements, compliance plan, threat model, architecture decision records and the client sign-off sheet.
- Continuous integration, security scanning, CodeQL, Dependabot and the GitHub Pages deploy workflow.

### Changed
- The client is no longer named on the site or in the documents; a [Company name] placeholder is shown until the client supplies the name (ADR 0007).
- A stale stock count is refused at approval by a tested rule (`countStillMatches`), and saved demo data with malformed recalls or counts is replaced.
- The compliance page describes the review that happens today accurately.
- Sign-off sheet asks whether department managers may authorise only their own department (B9).

### Fixed
- The footer sits at the bottom of the window on short pages instead of leaving an empty band below it, the second card in a row no longer starts lower than the first, and the footer links stay clear of the Suggest a change button.
