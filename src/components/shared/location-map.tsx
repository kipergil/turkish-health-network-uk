"use client";

import { useEffect, useRef } from "react";
import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoPoint } from "@/lib/schemas/common";

/** Same free, no-API-key style the directory map uses. */
const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

/**
 * A small real map centred on one place. Page scrolling still works over it
 * (`cooperativeGestures` asks for ctrl/two-finger to zoom), and the marker is
 * a plain DOM dot so it needs no sprite or icon assets.
 */
export function LocationMap({ geo, label }: { geo: GeoPoint; label: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE_URL,
      center: [geo.lng, geo.lat],
      zoom: 14,
      cooperativeGestures: true,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );

    const dot = document.createElement("div");
    dot.style.width = "18px";
    dot.style.height = "18px";
    dot.style.borderRadius = "9999px";
    dot.style.background = "#2563eb";
    dot.style.border = "3px solid #ffffff";
    dot.style.boxShadow = "0 1px 5px rgba(0, 0, 0, 0.4)";
    new maplibregl.Marker({ element: dot })
      .setLngLat([geo.lng, geo.lat])
      .addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [geo.lat, geo.lng]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Map showing ${label}`}
      className="bg-accent h-48 w-full"
    />
  );
}
