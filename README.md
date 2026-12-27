# KARIGARI Heritage

A marketplace backend for independent Indian craft workshops. A maker can document a piece, link it to a physical patch, publish it and track the share allocated to them as an order moves from dispatch to delivery. Buyers can also post bulk requirements so small workshops can find demand beyond their local market.

Built with **TypeScript, Next.js App Router, PostgreSQL and Prisma**. The browser uses IndexedDB for offline capture. This is a working prototype with simulated settlements by default. No production traffic or impact figures are claimed.

## Five-minute engineering walkthrough

1. Run `npm test`. The integration test executes the storefront SQL in an isolated PostgreSQL engine. A synthetic catalog of 10,000 pieces across 1,000 makers checks that both mapped regions retain their full counts and the response still selects eight distinct makers with one cover photo each. It needs no hosted database, AI key or payment account.
2. Read the [showcase queries](src/lib/showcaseQueries.ts) and [route](src/app/api/items/showcase/route.ts). The landing page used to fetch every published item, including image arrays, and compute its counts in the browser. It now requests aggregates and up to eight cards.
3. Follow a piece through [capture](src/app/api/items/capture/route.ts), [patch verification](src/app/api/items/attach-verify/route.ts) and [pricing review](src/lib/pricing.ts). A price below 70% of the estimated wage floor triggers a review flag. The flag alone cannot guarantee fair pay.
4. Trace the [settlement handler](src/app/api/payments/settle-escrow/route.ts) alongside the [split calculation](src/lib/escrow.ts) and [payout adapter](src/lib/razorpayPayout.ts). Inspect the stage checks, provider references and transaction that records a stage change with its audit entry.

## System design

```mermaid
flowchart LR
    Maker[Workshop] --> Queue[IndexedDB capture queue]
    Queue --> Capture[Capture and patch verification]
    Capture --> DB[(PostgreSQL)]
    Buyer[Buyer] --> Demand[Demand board]
    Demand --> DB
    DB --> Preview[Showcase and market reads]
    Preview --> Buyer
    Buyer --> Checkout[Checkout and payment verification]
    Checkout --> DB
    DB --> Settlement[Dispatch and delivery ledger]
    Settlement --> Audit[Audit records]
    Settlement --> Adapter[Simulated or RazorpayX payout]
```

### Making a limited storefront fairer

A workshop with many new listings could fill every spotlight slot. PostgreSQL selects the newest published piece from each maker, then takes eight of those pieces in descending creation order with an ID tie-breaker. Only the first photograph of each selected piece crosses the API boundary. All pieces remain eligible for the marketplace.

The two queries use one repeatable-read transaction. A publication between reads cannot produce a card from a newer snapshot than the counts. The response permits 30 seconds of shared caching and 60 seconds of stale-while-revalidate. The handler returns a non-cacheable 503 on failure so the UI can distinguish an outage from an empty catalog.

| Field in `GET /api/items/showcase` | Meaning |
| --- | --- |
| `pieces` | Published records, including those without a location |
| `artisans` | Distinct makers with at least one published QR-verified piece |
| `clusters` | Distinct trimmed, case-insensitive locations with cluster name as fallback |
| `pins` | Location totals resolvable by the [city gazetteer](src/lib/indiaGeo.ts) |
| `items` | Up to eight public cards, one per maker, excluding patch IDs and payment details |

The card count is bounded. Database aggregation still depends on catalog size and the pin list grows with mapped locations. Photos can be inline data URLs. Before claiming scale, measure query plans and response bytes on representative data, evaluate a partial publication index, move images to thumbnail storage and paginate the full marketplace server-side.

The [buyer board](src/app/api/demand/route.ts) requests `GET /api/demand?status=ALL&limit=100&includeTotal=1`. The API uses the same filters for rows and count in one snapshot. The top count covers all matching requests. The board breakdown describes the loaded page. Callers that omit `includeTotal` skip the count query.

### Where the money goes

For a ₹10,000 sale the ledger allocates ₹4,000 at dispatch and ₹4,936 at delivery. The maker receives a total allocation of ₹8,936. A referred order also allocates ₹500 from the platform side to the creator. The calculation rounds each tranche to whole rupees, so the effective percentage can vary for smaller sales.

Checkout collection and outgoing payouts are separate integrations. Keep `RAZORPAYX_ENABLED=false` for demos. The payout adapter requires explicit configuration for live transfers. A simulated ledger entry provides no evidence of bank credit.

## Local setup

Use Node.js 24, npm and a disposable PostgreSQL database. From this repository directory in PowerShell, run the following commands.

```powershell
npm ci
npm test
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set `DATABASE_URL` to the local database and supply a fresh `JWT_SECRET` in `.env`. Set `PUBLIC_BASE_URL` and `NEXT_PUBLIC_BASE_URL` to `http://localhost:3000`. Leave live payout credentials unset. See [.env.example](.env.example) for optional provider settings.

```powershell
npx prisma db push
npm run dev
```

Open [the storefront](http://localhost:3000), [workshop registration](http://localhost:3000/register), [marketplace](http://localhost:3000/marketplace), [buyer board](http://localhost:3000/buyer) or [creator programme](http://localhost:3000/creators).

**Optional sample data** — `npm run seed` deletes existing records before inserting examples. Use it only with a disposable database. The tests create their own fixtures and never invoke this script.

For a production-mode preview, run `npm run build` and then `npm start`. The build downloads Google fonts. Service worker caching is enabled in production mode.

## Boundaries of the demo

- The [buyer board](src/app/api/demand/route.ts) uses a name stored in the browser. It needs authenticated buyer ownership and order authorization before real customer use.
- The legacy market endpoint has an unrestricted listing mode. Review its publication and access rules before storing private inventory. The showcase applies its own published-only condition.
- The tests cover SQL selection and aggregation, the price threshold and settlement arithmetic. Live payment delivery, provider reconciliation, concurrent retries and production load require separate validation.
- The physical patch and verification photo support provenance checks. They cannot independently certify the origin of every object.

The [Prisma schema](prisma/schema.prisma) and [integration tests](tests/heritage.test.ts) are the quickest references for the data model and tested behavior.
