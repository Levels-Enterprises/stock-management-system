# 0007. The client is not named publicly; feedback is sent by WhatsApp from the reviewer's own phone

Date: 21 December 2026. Status: Accepted (Peter Manda, 21 December 2026). Adds to ADR 0003.

## Context

The repository and the site are public. Peter Manda decided the client's name must not appear in them. He shares the prototype with the client on WhatsApp, and the client needs a simple way to say what must change without a GitHub account.

## Decision

- The site and documents use the placeholder **[Company name]** (or "the client"). The real name lives only in private records. The client supplies the name to show as sign-off item C1.
- A Feedback page turns the sign-off questions into a form: Accept or Needs a change per question, notes on any page, company facts, and an overall decision. Every page has a **Suggest a change** button that opens it with that page selected (from the demo, the note starts with the screen name).
- Answers stay in the reviewer's browser. One button opens WhatsApp through `https://wa.me/?text=...` with the whole message filled in; the reviewer chooses the chat and presses send. No phone number is published, and the site sends nothing itself.
- The questions live in one list (`site/js/signoff-items.js`); a test fails if `docs/CLIENT_SIGN_OFF.md` drifts from it.

## Options considered

- **A form that posts to a server or a Google Form**: needs a back end or a third-party processor of the client's comments, and a privacy notice. Not worth it for one reviewer.
- **Publishing Peter's WhatsApp number in the link**: fewer taps, but puts a personal number on a public site.
- **GitHub issues**: the client does not use GitHub.

## Consequences

- Earlier commits in the public history still contain the name. Removing it needs a history rewrite and a force push, which the repository rules forbid without Peter's explicit decision.
- Very long feedback may exceed what a WhatsApp link opens; the page then tells the reviewer to copy and paste instead.
