import { Prisma } from "@prisma/client";

// Every maker has at most one profile. Missing locations still contribute to totals.
export const locationsQuery = Prisma.sql`
  WITH listed AS (
    SELECT c."artisanId", c."qrVerified",
           COALESCE(NULLIF(trim(p.location), ''), NULLIF(trim(p."clusterName"), '')) AS place
    FROM "CraftItem" c
    LEFT JOIN "ArtisanProfile" p ON p."userId" = c."artisanId"
    WHERE c."isListedOnMarketplace"
  )
  SELECT min(place) AS location, count(*)::int AS pieces,
         (count(DISTINCT "artisanId") FILTER (WHERE "qrVerified"))::int AS artisans
  FROM listed
  GROUP BY lower(place)
  ORDER BY pieces DESC, location
`;

// Rank narrow keys first. Only fetch photos for the final eight cards.
export const workshopsQuery = Prisma.sql`
  WITH latest AS (
    SELECT DISTINCT ON ("artisanId") id, "createdAt"
    FROM "CraftItem"
    WHERE "isListedOnMarketplace"
    ORDER BY "artisanId", "createdAt" DESC, id
  ), picks AS (
    SELECT id FROM latest ORDER BY "createdAt" DESC, id LIMIT 8
  )
  SELECT c.id, c."craftType", c.images[1:1] AS images, c."askingPrice",
         c."salePrice", c."standardMarketPrice", c."fairWageFloor",
         json_build_object('name', u.name, 'location', p.location,
                           'clusterName', coalesce(p."clusterName", '')) AS artisan
  FROM picks
  JOIN "CraftItem" c ON c.id = picks.id
  JOIN "User" u ON u.id = c."artisanId"
  LEFT JOIN "ArtisanProfile" p ON p."userId" = u.id
  ORDER BY c."createdAt" DESC, c.id
`;
