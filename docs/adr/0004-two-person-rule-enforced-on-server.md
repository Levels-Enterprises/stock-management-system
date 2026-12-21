# 0004. The two-person rule and store access are enforced on the server in production

Date: 21 December 2026. Status: Accepted.

## Context

Staff accountability depends on two rules: whoever records a removal or count cannot authorise it, and store staff see only their own store. In the prototype both run in the browser, where any visitor can change them.

## Decision

In production every such rule is checked on the server for every request, and again in the database through row-level access rules, using the signed-in account, never a value sent by the page. The browser only hides buttons a person cannot use. The activity log table accepts inserts only.

## Consequences

- The rules in `site/js/logic.js` move to the server unchanged, with their tests.
- Server tests call each endpoint as each role to prove a clerk cannot authorise and a store cannot read another store.
