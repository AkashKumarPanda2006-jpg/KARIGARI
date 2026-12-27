import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { locationsQuery, workshopsQuery } from "../src/lib/showcaseQueries";
import { summarize, type LocationTotal, type PreviewItem } from "../src/lib/showcase";
import { advanceFor, finalSettlementFor, creatorCommissionFor } from "../src/lib/escrow";
import { getPricingDiscrepancy } from "../src/lib/pricing";

test("showcase SQL isolates published workshops and limits the photo payload", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE TABLE "User" (id text PRIMARY KEY, name text, email text DEFAULT 'private');
      CREATE TABLE "ArtisanProfile" ("userId" text UNIQUE, location text, "clusterName" text, "upiId" text DEFAULT 'private');
      CREATE TABLE "CraftItem" (
        id text PRIMARY KEY, "artisanId" text, "createdAt" timestamp DEFAULT now(),
        "isListedOnMarketplace" boolean, "qrVerified" boolean, "craftType" text DEFAULT 'Ikat',
        images text[] DEFAULT ARRAY['cover', 'private'], "patchId" text DEFAULT 'private',
        "askingPrice" float, "salePrice" float, "standardMarketPrice" float, "fairWageFloor" float
      );
    `);
    const totals = async () => summarize((await db.query<LocationTotal>(locationsQuery.text)).rows);
    const cards = async () => (await db.query<PreviewItem>(workshopsQuery.text)).rows;
    assert.deepEqual(await totals(), { pieces: 0, artisans: 0, clusters: 0, pins: [] });
    assert.deepEqual(await cards(), []);
    await db.exec(`
      INSERT INTO "User" (id,name) SELECT i::text,'Maker '||i FROM generate_series(1,12) i;
      INSERT INTO "ArtisanProfile" VALUES ('1',' Delhi ',NULL),('2','delhi',NULL),('3','', 'Unmapped');
      INSERT INTO "CraftItem" (id,"artisanId","isListedOnMarketplace","qrVerified","createdAt") VALUES
        ('draft','2',false,true,'2026-02-01'), ('old','1',true,true,'2025-01-01'),
        ('new','1',true,true,'2026-01-01'), ('second','2',true,false,'2025-02-01'),
        ('unknown','3',true,true,'2025-03-01'), ('missing','4',true,false,'2025-04-01');
    `);
    const summary = await totals();
    assert.equal(summary.pieces, 5);
    assert.equal(summary.artisans, 2);
    assert.equal(summary.clusters, 2);
    assert.equal(summary.pins.length, 1);
    assert.equal(summary.pins[0].pieces, 3);
    const preview = await cards();
    assert.deepEqual(
      preview.map((item) => item.id),
      ["new", "missing", "unknown", "second"],
    );
    assert.deepEqual(preview[0].images, ["cover"]);
    assert.doesNotMatch(JSON.stringify(preview), /private/);
    // Exercise the same query with many listings and tied publication dates.
    // This checks cardinality and ordering, without asserting machine-specific latency.
    await db.exec(`
      TRUNCATE "CraftItem", "ArtisanProfile", "User";
      INSERT INTO "User" (id,name) SELECT i::text, 'Maker '||i FROM generate_series(1,1000) i;
      INSERT INTO "ArtisanProfile" ("userId", location)
        SELECT id, CASE WHEN id::int % 2 = 0 THEN 'Delhi' ELSE 'Bargarh' END FROM "User";
      INSERT INTO "CraftItem" (id,"artisanId","isListedOnMarketplace","qrVerified")
        SELECT id||'-'||n, id, true, true FROM "User" CROSS JOIN generate_series(1,10) n;
    `);
    const large = await totals();
    assert.equal(large.pieces, 10000);
    assert.equal(large.artisans, 1000);
    assert.deepEqual(large.pins.map((pin) => pin.pieces), [5000, 5000]);
    const picks = await cards();
    assert.equal(picks.length, 8);
    assert.equal(new Set(picks.map((item) => item.artisan.name)).size, 8);
    assert.ok(picks.every((item) => item.images.length === 1));
    assert.deepEqual(await cards(), picks);
  } finally {
    await db.close();
  }
});

test("the two maker entries and creator commission use separate rates", () => {
  assert.equal(advanceFor(10000), 4000);
  assert.equal(finalSettlementFor(10000), 4936);
  assert.equal(creatorCommissionFor(10000), 500);
});

test("pricing flags an offer below 70% of the wage floor before sale", () => {
  assert.equal(getPricingDiscrepancy({ fairWageFloor: 1000, askingPrice: 699 }).flagged, true);
  assert.equal(getPricingDiscrepancy({ fairWageFloor: 1000, askingPrice: 700 }).flagged, false);
});
