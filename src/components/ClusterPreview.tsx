"use client";
import { useEffect, useRef } from "react";
import type { Showcase } from "@/lib/showcase";
import "leaflet/dist/leaflet.css";

// Bundle Leaflet eagerly. Its module reads window, so only evaluate it in the browser.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const leaflet: typeof import("leaflet") | null = typeof window === "undefined" ? null : require("leaflet");

export function ClusterPreview({ pins }: { pins: Showcase["pins"] }) {
  const canvas = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const L = leaflet;
    if (!L || !canvas.current || !pins.length) return;
    const map = L.map(canvas.current, { scrollWheelZoom: false, zoomAnimation: false, fadeAnimation: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const bounds = L.latLngBounds([]);
    for (const pin of pins) {
      const point = L.latLng(pin.lat, pin.lon);
      bounds.extend(point);
      const label = document.createElement("span");
      label.textContent = pin.location + " · " + pin.pieces + " listed";
      L.marker(point, {
        title: label.textContent,
        icon: L.divIcon({ className: "kg-pin", iconSize: [20, 20] }),
      })
        .addTo(map)
        .bindPopup(label);
    }
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 7, animate: false });
    return () => {
      map.remove();
    };
  }, [pins]);
  return (
    <div
      ref={canvas}
      id="cluster-map"
      tabIndex={0}
      aria-label="Locations of listed crafts"
      className="kg-map"
    />
  );
}
