# Requirements

Each requirement has an identifier so that tests, pull requests and the client sign-off can refer to it. "Prototype" says whether the GitHub Pages demo already shows it. MVP means the minimum viable product built in phase 3.

## Roles

| Role | Store scope | Can record | Can authorise | Can issue recalls |
|---|---|---|---|---|
| Clerk | Own store | Removals, counts | No | No |
| Department manager | Own store | Removals, counts | Others' entries, own store | No |
| Store manager | Own store | Removals, counts | Others' entries, own store | No |
| Head office | All stores | - | Any store | Yes |

## Functional requirements

| ID | Requirement | Acceptance test | Prototype |
|---|---|---|---|
| EXP-1 | Show every batch on the shelf with product, batch, expiry date, days left and status | A batch expiring today shows "Within 3 days"; yesterday shows "Expired" | Yes |
| EXP-2 | Filter by department and status | Choosing Dairy shows only dairy lines | Yes |
| EXP-3 | Record removal of expired or damaged stock with quantity and reason | Quantity above what is on the shelf and not already pending is refused | Yes |
| EXP-4 | Value at risk in rands | Value equals quantity on shelf times unit cost | Yes |
| RCL-1 | Head office issues a recall by product and one or more batch numbers | Batch matching ignores case and all spaces ("b 100" matches "B100") | Yes |
| RCL-2 | Every store holding a recalled batch sees it with quantity on shelf | A store without the batch sees "No affected stock" | Yes |
| RCL-3 | Head office sees units outstanding per store and can close a recall only at zero | Close button appears only when every store is at zero | Yes |
| VER-1 | Department count against system quantity | Variance shown in units and percent | Yes |
| VER-2 | Counts above tolerance need a manager's review | A 3% difference with a 2% tolerance waits for review | Yes |
| VER-3 | An accepted count becomes the system quantity, and its variance is reported | After acceptance the expected quantity equals the count; Reports lists the variance | Yes |
| VER-4 | Stock waiting for removal authorisation is not expected on the shelf in a count | A line with 6 units pending removal expects 6 fewer | Yes |
| ACC-1 | Two-person rule for removals and counts | The recorder cannot authorise; a clerk cannot authorise; another store's manager cannot authorise | Yes |
| ACC-2 | Activity log of every action with person, role, store and time | Every demo action appears (the demo's Reset clears it; production cannot) | Yes |
| ACC-3 | Activity log cannot be edited or deleted by any user | Database refuses update and delete on the log table | MVP |
| REP-1 | Value at risk by department | Each bar equals the sum of the Value column in the expiry list for that department, excluding in-date lines | Yes |
| REP-2 | Stock written off by reason | Only authorised removals count | Yes |
| REP-3 | CSV export safe to open in a spreadsheet | A cell starting with "=" is exported as text | Yes |
| MSM-1 | Head office comparison of all branches | One row per store with the same measures as Overview | Yes |
| MSM-2 | Store staff never see other stores | Server returns no rows for other stores | MVP (rule shown in prototype) |
| AUTH-1 | Each person signs in with their own account | No shared logins; multi-factor sign-in for head office | MVP |
| INT-1 | Import products and stock from the retailer's system | Scoped per client after G1 | Later |
| OFF-1 | Counts can be entered offline and sent later | Count entered with no network arrives once online, once only | MVP |
| NOT-1 | Alerts for new recalls and expired stock | Email or SMS to named roles | Later |

## Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-1 | Works on current phone, tablet and desktop browsers; usable at 360 pixels wide |
| NFR-2 | Meets the Web Content Accessibility Guidelines (WCAG) 2.2 level AA as a target: keyboard use, labels, contrast |
| NFR-3 | Security to the OWASP Application Security Verification Standard level 2 as a target in production |
| NFR-4 | Personal information handled as POPIA requires; see [COMPLIANCE.md](COMPLIANCE.md) |
| NFR-5 | Availability and support targets as agreed in each client's SLA |
| NFR-6 | Backups daily, restore tested at least every quarter |
| NFR-7 | Money stored as whole cents, never as floating point numbers |
| NFR-8 | Dates handled as calendar days in South African time, so status never changes with the time of day |
