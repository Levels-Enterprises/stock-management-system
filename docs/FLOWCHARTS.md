# Flowcharts

These diagrams show how the platform works and how it will be delivered. They are written in Mermaid, which GitHub draws as pictures when you open this file on GitHub. Each process flow matches a screen in the [working demo](https://levels-enterprises.github.io/stock-management-system/demo/), so the client can read a diagram and then try the same steps.

Contents:

1. [System context](#1-system-context)
2. [Daily expiry check](#2-daily-expiry-check)
3. [Product recall](#3-product-recall)
4. [Stock verification (count)](#4-stock-verification-count)
5. [Two-person authorisation](#5-two-person-authorisation)
6. [Who sees what](#6-who-sees-what)
7. [Delivery lifecycle and approval gates](#7-delivery-lifecycle-and-approval-gates)
8. [Change process for every piece of work](#8-change-process-for-every-piece-of-work)

---

## 1. System context

Who uses the platform and what it connects to. Dashed boxes are later phases, agreed per client.

```mermaid
flowchart LR
    subgraph Store["Each store"]
        C[Clerk]
        DM[Department manager]
        SM[Store manager]
    end
    HO[Head office]
    SUP[Supplier or regulator<br/>recall notice]

    C -->|records checks, removals, counts| P
    DM -->|authorises| P
    SM -->|authorises, views store reports| P
    HO -->|issues recalls, compares branches| P
    SUP -.->|notice| HO

    P[(Retail Stock<br/>Management Platform)]

    P -.->|later phase| POS[Point-of-sale or<br/>stock system]
    P -.->|later phase| MAIL[Email or SMS alerts]
```

## 2. Daily expiry check

Run at the start of each trading day, per department.

```mermaid
flowchart TD
    A([Store opens]) --> B[Open the expiry list for the department]
    B --> C{Status of each batch}
    C -->|Expired| D[Take stock off the shelf]
    C -->|Within 3 days| E[Mark down or move to the front,<br/>as the store's policy says]
    C -->|Within 7 days| F[Watch: no action yet]
    C -->|In date| G([No action])
    D --> H[Clerk records the removal:<br/>product, batch, quantity, reason]
    H --> I[Removal waits for authorisation]
    I --> J{{Two-person authorisation<br/>see flowchart 5}}
    J -->|Authorised| K[Stock on hand reduced<br/>and value written off]
    J -->|Rejected| L[Clerk checks the shelf again]
    L --> H
    K --> M([Shown in reports and the activity log])
```

## 3. Product recall

From a supplier or regulator notice to every affected unit off every shelf.

```mermaid
flowchart TD
    A([Recall notice received]) --> B[Head office issues the recall:<br/>product, batch numbers, reason]
    B --> C[Platform finds every store<br/>holding the named batches]
    C --> D[Each affected store sees the recall<br/>with the quantity on its shelves]
    D --> E[Store staff remove the stock<br/>and record each removal]
    E --> F{{Two-person authorisation}}
    F --> G{Units still on shelves<br/>in any store?}
    G -->|Yes| H[Head office sees which stores<br/>are outstanding and follows up]
    H --> E
    G -->|No| I[Head office closes the recall]
    I --> J([Recall report kept as evidence])
```

## 4. Stock verification (count)

```mermaid
flowchart TD
    A([Count due for a department]) --> B[Clerk counts what is on the shelf<br/>for every batch, leaving out stock<br/>already waiting for removal]
    B --> C[Platform compares the count<br/>with the system quantity]
    C --> D{Any line differs by more<br/>than the agreed tolerance?}
    D -->|No| E[Count accepted automatically:<br/>system quantity set to the count]
    D -->|Yes| F[Count waits for a manager's review]
    F --> G{{Two-person authorisation}}
    G -->|Accepted| H[System quantity set to the count;<br/>variance recorded]
    G -->|Rejected| I[Recount]
    I --> B
    E --> J([Variance shown in reports])
    H --> J
```

The tolerance (2% in the demo) is a placeholder; the client sets it in discovery.

## 5. Two-person authorisation

The rule that makes staff accountability real. The same rule applies to removals and counts.

```mermaid
flowchart TD
    A([Item waiting for authorisation]) --> B{Is the person signed in<br/>the one who recorded it?}
    B -->|Yes| X[Refused: another person must authorise]
    B -->|No| C{Is their role department<br/>manager or higher?}
    C -->|No| Y[Refused: role cannot authorise]
    C -->|Yes| D{Head office, or the<br/>same store as the item?}
    D -->|No| Z[Refused: not their store]
    D -->|Yes| E{Decision}
    E -->|Authorise| F[Item authorised]
    E -->|Reject| G[Item rejected]
    F --> H([Activity log: who, what, when, which store])
    G --> H
    X --> H2([Nothing changes])
    Y --> H2
    Z --> H2
```

In the prototype these rules run in the browser and are tested in `tests/logic.test.js`. In production they are enforced on the server and in the database (see [ADR 0004](adr/0004-two-person-rule-enforced-on-server.md)), because rules in a browser can be bypassed.

## 6. Who sees what

```mermaid
flowchart LR
    subgraph Roles
        CL[Clerk]
        DM[Department manager]
        SM[Store manager]
        HO[Head office]
    end
    subgraph OwnStore["Own store only"]
        R1[Record removals and counts]
        R2[Authorise others' entries]
        R3[Reports for their store]
    end
    subgraph AllStores["All stores"]
        R4[Issue and close recalls]
        R5[Compare branches]
        R6[Authorise any store's entries<br/>and see every store's reports]
    end
    CL --> R1 & R3
    DM --> R1 & R2 & R3
    SM --> R1 & R2 & R3
    HO --> R4 & R5 & R6
```

## 7. Delivery lifecycle and approval gates

Nothing moves to the next phase until its gate is passed. The client signs gates G1, G3 and G5.

```mermaid
flowchart LR
    P0[0. Initiation<br/>repo, plan, WBS] --> P1[1. Prototype<br/>this demo]
    P1 --> G1{G1: Client<br/>accepts prototype}
    G1 -->|Changes needed| P1
    G1 -->|Accepted| P2[2. Design<br/>data model, security, hosting]
    P2 --> G2{G2: Independent<br/>architecture and<br/>security review}
    G2 --> P3[3. Build MVP<br/>server, database, sign-in]
    P3 --> G3{G3: Client accepts<br/>on staging}
    G3 -->|Changes needed| P3
    G3 --> P4[4. Pilot<br/>one store]
    P4 --> G4{G4: Pilot results,<br/>security check,<br/>production audit}
    G4 --> P5[5. Production rollout<br/>in waves]
    P5 --> G5{G5: Client<br/>sign-off per wave}
    G5 --> P6[6. Support and<br/>improvement]
```

## 8. Change process for every piece of work

How each change reaches users. `main` is protected, so no step can be skipped.

```mermaid
flowchart TD
    A([Issue or change request]) --> B[Branch from main]
    B --> C[Change, with tests for any rule that<br/>touches stock, money or access]
    C --> D[Self-review, then pull request]
    D --> E[CI: lint, tests, dependency audit,<br/>secret scan, CodeQL]
    E -->|Fails| C
    E -->|Passes| F[Independent review]
    F -->|Changes asked| C
    F -->|Approved| G[Merge to main]
    G --> H[GitHub Pages deploys the prototype]
    H --> I[Check the live site]
    I --> J([Changelog updated, client told])
```
