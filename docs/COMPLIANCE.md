# Legal and compliance plan

This page lists the South African laws that are likely to apply to the platform and to the retailers who use it, and what the platform does about each. **It is a planning document, not legal advice.** Section references and duties must be confirmed by a South African legal adviser before the production pilot (gate G4). Where a detail has not been checked against the primary source, it says so.

## Laws that apply to the platform and its operator

| Law | Why it applies | What the platform does | Confirm with adviser |
|---|---|---|---|
| Protection of Personal Information Act 4 of 2013 (POPIA) | The platform holds staff names, roles and activity, which is personal information | Collect only what accountability needs; access by role and store; encryption in transit and at rest; activity log retention period agreed per client; support for access and correction requests | Whether Midnight Crew Group is an operator for each retailer (the retailer being the responsible party), the content of the operator agreement (POPIA sections 20 and 21 cover operators, to be confirmed), breach notification duties, and cross-border transfer rules if data is hosted outside South Africa |
| Cybercrimes Act 19 of 2020 | Duties for electronic communications service providers and financial institutions to report certain offences | Incident response plan; logs kept to support an investigation | Whether the reporting duty applies to a software provider of this kind |
| Electronic Communications and Transactions Act 25 of 2002 (ECTA) | Electronic records and sign-offs used as evidence of checks and recalls | Activity log is append-only, time-stamped and tied to an individual account | Whether the log meets the Act's tests for reliability of a data message used as evidence |
| Consumer Protection Act 68 of 2008 (CPA) | Applies to the retailer, not the software: unsafe goods, product recalls and liability | Recall module and records that show when each store removed the stock | Which recall records a retailer must keep, and for how long |
| Foodstuffs, Cosmetics and Disinfectants Act 54 of 1972, with its labelling regulations | Applies to the retailer: date marking and sale of foodstuffs | Expiry tracking by batch | Whether "use by" and "best before" must be treated differently (sign-off item B8) |
| Tax Administration Act 28 of 2011 | Record keeping for write-offs that affect tax | Export of authorised write-offs | Required retention period for write-off records |
| Basic Conditions of Employment Act 75 of 1997 and Labour Relations Act 66 of 1995 | Activity records about staff may be used in performance or disciplinary processes | Records actions, never location; staff can see their own record; no automated penalties | Whether retailers must consult staff or unions before introducing the platform |

## Supplier compliance the partner pages ask for

These are facts about Midnight Crew Group, supplied by them, and shared privately when certificates are needed: Companies and Intellectual Property Commission (CIPC) registration, Broad-Based Black Economic Empowerment (B-BBEE) level under the B-BBEE Act 53 of 2003, tax compliance status from the South African Revenue Service (SARS), value-added tax (VAT) registration, and Central Supplier Database (CSD) registration for public-sector clients.

## Data protection design (privacy by design)

| Principle | How it is met |
|---|---|
| Minimum data | Name, work role, store and activity only. No identity numbers, home addresses or location tracking |
| Purpose | Stock control and accountability only; written in each client's agreement |
| Access | Role and store based; head office access by named individuals with multi-factor sign-in |
| Security | See [THREAT_MODEL.md](THREAT_MODEL.md) |
| Retention | Period agreed with each retailer; deletion after it ends; data returned on exit |
| Transparency | Privacy notice shown to staff at first sign-in |
| Assessment | A data protection impact assessment in phase 2, before any real data |

## The prototype

The GitHub Pages prototype holds no real personal information. It sets no cookies, sends no data, and keeps its made-up data in the visitor's own browser storage.
