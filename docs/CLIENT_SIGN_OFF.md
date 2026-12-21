# Prototype review and sign-off (gate G1)

The client reviews the prototype on the **Feedback page** of the live site: https://levels-enterprises.github.io/stock-management-system/feedback.html . It works on a phone, saves answers on the device, and sends everything as one WhatsApp message with one button. Every page also has a **Suggest a change** button that opens the Feedback page with that page selected; from the demo, the note also names the screen.

This document is the printable copy of the same questions. The Feedback page is built from `site/js/signoff-items.js`, and a test fails if the two lists differ. When the client has answered every question, the prototype is accepted (or the changes become issues) and design work starts.

The demo keeps its data in the reviewer's own browser. **Reset demo** starts it again at any time.

## A. Try each flow in the demo

Open the demo, do what each line says, then choose Accept or Needs a change.

| # | Question | Accept / change needed |
|---|---|---|
| A1 | As Head office, open Overview. Is the summary what a head office manager needs first thing? | |
| A2 | As Shelf clerk, Branch 01, open Expiry and record the removal of an expired item. | |
| A3 | Still as the clerk, open Approvals. The clerk cannot authorise their own removal. Is that the right rule? | |
| A4 | Switch to Dairy manager, Branch 01 and authorise the removal. | |
| A5 | As Head office, open Recalls and issue a recall. Then check which stores still hold the batch. | |
| A6 | As a clerk, open Stock count, enter counts and submit. Then authorise it as a manager. | |
| A7 | Open Activity log. Is every action you took listed with the right person and time? | |
| A8 | As Head office, open Reports and All stores, and download the CSV file. Are these the reports a manager would use? | |
| A9 | Is the demo usable on a phone, in a store aisle? | |

## B. Business rules to confirm

Each line shows what the prototype does now. Accept it, or say what it should be.

| # | Question | Accept / change needed |
|---|---|---|
| B1 | Expiry warnings: urgent within 3 days, soon within 7 days. | |
| B2 | A product is still sellable on its expiry date and counts as expired the day after. | |
| B3 | A count needs a manager's review when any line differs by more than 2%. | |
| B4 | Department managers and above authorise removals and counts in their own store; head office in any store. | |
| B5 | Only counts above the tolerance are reviewed; others are accepted automatically. | |
| B6 | Reasons for removal: expired, recall, damaged. | |
| B7 | Departments: dairy, bakery, fresh produce, butchery, grocery, health and beauty. | |
| B8 | One date per batch: "use by" and "best before" are not treated differently yet. | |
| B9 | A department manager may authorise for any department in their own store, not only their own department. | |

## C. Facts only your company can supply

These fill the yellow "To be supplied" boxes on the pages. Type the answer, or leave it blank for now. Registration and VAT numbers are fine to type. Never type a tax compliance PIN or a password here; certificates are shared privately, not through this form.

| # | Question | Answer |
|---|---|---|
| C1 | Company name, as it should appear on the pages | |
| C2 | Company profile: year founded, location, team | |
| C3 | Current and past clients, with permission to name them | |
| C4 | CIPC registration number | |
| C5 | B-BBEE level and certificate expiry date | |
| C6 | VAT and Central Supplier Database numbers, if any | |
| C7 | Staff available for onboarding and support | |
| C8 | Prices per tier and payment terms | |
| C9 | Employment practices, environmental policy, local ownership | |
| C10 | Previous work with large retailers | |
| C11 | The proposed service levels on Contracts and support: keep or change? | |

## D. Look and wording

| # | Question | Accept / change needed |
|---|---|---|
| D1 | Product name "Retail Stock Management Platform": keep it? | |
| D2 | Logo and colours: keep the placeholder for now? | |
| D3 | Is all the wording on the pages something you are willing to commit to? | |

## E. Sign-off

| | Name | Date | Decision |
|---|---|---|---|
| Client | | | Accepted / Accepted with changes / Not accepted |
| Levels Enterprises | Peter Manda | | |

## After feedback arrives

Each change becomes a GitHub issue using the **Change request** template, with the item number (for example B3) as its source, and is fixed through a pull request. The answers to section C replace the yellow "To be supplied" boxes on the pages.
