"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { imageProps, marketPrice } from "@/lib/marketplace";
import { formatRupees } from "@/lib/pricing";

import type { PreviewItem } from "@/lib/showcase";
export function HeritageMarquee({ items }: { items: PreviewItem[] }) {
  return (
    <div className="kg-collection kg-row">
      {items.map((item) => (
        <MarqueeCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function MarqueeCard({ item }: { item: PreviewItem }) {
  const [hovered, setHovered] = useState(false);
  const price = marketPrice(item);
  const region = item.artisan.location || item.artisan.clusterName;

  return (
    <Link
      href={`/marketplace/product/${item.id}`}
      className="kg-bento-card group relative shrink-0 w-[240px] sm:w-[260px] block"
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--color-pill)]">
        {item.images?.[0] ? (
          <Image
            loading="eager"
            {...imageProps(item.images[0])}
            fill
            alt={item.craftType}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            sizes="260px"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-gray-400">
            <Package size={36} strokeWidth={1.4} />
          </span>
        )}

        {/* Hover overlay */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col justify-end p-4 transition-opacity duration-300"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 50%, transparent 100%)",
            opacity: hovered ? 1 : 0,
          }}
        >
          <h3 className="kg-display text-[16px] leading-snug text-white">{item.craftType}</h3>
          {price !== null && <span className="text-[14px] text-white/80 mt-0.5">{formatRupees(price)}</span>}
          <p className="text-[12px] text-white/70 mt-1.5 leading-snug">
            <span className="text-white/90">Artisan:</span> {item.artisan.name}
          </p>
          {region && <p className="text-[11px] text-white/60 mt-0.5">{region}</p>}
        </div>
      </div>

      {/* Below-image label — always visible */}
      <div className="mt-3 px-0.5">
        <h3 className="kg-display text-[15px] leading-snug text-gray-900 truncate">{item.craftType}</h3>
        <p className="text-[12px] text-gray-500 mt-0.5 truncate">
          {item.artisan.name}
          {region && <span className="text-gray-400"> · {region}</span>}
        </p>
      </div>
    </Link>
  );
}
