import type { MarketItem } from "./marketplace";
import { locateCity } from "./indiaGeo";

export type PreviewItem = Pick<
  MarketItem,
  "id" | "images" | "craftType" | "salePrice" | "askingPrice" | "standardMarketPrice" | "fairWageFloor"
> & {
  artisan: Pick<MarketItem["artisan"], "name" | "location" | "clusterName">;
};
export type LocationTotal = { location: string | null; pieces: number; artisans: number };

// Each maker has a single profile, so they belong to exactly one group,
// including the unnamed group. Never guess coordinates for an unknown place.
export function summarize(groups: LocationTotal[]) {
  let pieces = 0,
    artisans = 0,
    clusters = 0;
  const pins = [];
  for (const group of groups) {
    pieces += group.pieces;
    artisans += group.artisans;
    if (!group.location) continue;
    clusters++;
    const point = locateCity(group.location);
    if (point) pins.push({ location: group.location, pieces: group.pieces, lat: point.lat, lon: point.lon });
  }
  return { pieces, artisans, clusters, pins };
}
export type Showcase = ReturnType<typeof summarize> & { items: PreviewItem[] };
