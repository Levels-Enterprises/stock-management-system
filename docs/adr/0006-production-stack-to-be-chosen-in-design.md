# 0006. Production hosting and database chosen in phase 2, against stated criteria

Date: 21 December 2026. Status: Proposed. To be decided in phase 2, after gate G1.

## Context

The production platform needs real sign-in, a database with per-store access rules, an append-only log, backups and South African data protection. The choice depends on facts not known yet: the number of stores, whether retailers require data to stay in South Africa, and which retailer systems must connect.

## Criteria

1. Row-level access rules in the database, so store isolation does not depend on application code alone.
2. Hosting region and contracts that satisfy POPIA rules on cross-border transfer, as confirmed by the legal adviser.
3. Daily backups with tested restore.
4. Ability to send every security header.
5. Cost per store that fits the subscription price.
6. Skills available to maintain it.

## Candidates to compare

- **Supabase (managed PostgreSQL with row-level security and built-in sign-in), with a static front end on Cloudflare Pages**: the stack chosen for 001-fragrance, so the team already knows it. Region availability and the operator agreement must be checked.
- **Node.js (Express) with PostgreSQL on a managed host**: the stack of the electivepro project; more control, more to operate.

No candidate is chosen here. This record will be replaced by an accepted decision with the comparison filled in.
