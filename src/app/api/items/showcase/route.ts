import { locationsQuery, workshopsQuery } from "@/lib/showcaseQueries";
import { prisma } from "@/lib/prisma";
import { summarize, type PreviewItem, type LocationTotal } from "@/lib/showcase";

export async function GET() {
  try {
    // Keep counts and cards on the same snapshot during concurrent publication.
    const [groups, items] = await prisma.$transaction(
      [
        prisma.$queryRaw<LocationTotal[]>(locationsQuery),
        // Give more workshops a turn. Rank IDs first, then fetch only one photograph per card.
        prisma.$queryRaw<PreviewItem[]>(workshopsQuery),
      ],
      { isolationLevel: "RepeatableRead" },
    );
    return Response.json(
      { ...summarize(groups), items },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } },
    );
  } catch (error) {
    console.error("Showcase read failed", error instanceof Error ? error.name : "Database error");
    return Response.json(
      { error: "Showcase unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
