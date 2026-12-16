"use client";

import { ExternalLink, MapPin, Navigation } from "lucide-react";

interface GoogleMapEmbedProps {
  title: string;
  address: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  height?: number;
}

/**
 * Google Maps integration component (Maps Embed + Direct Navigation Deep Link).
 * Supports NEXT_PUBLIC_GOOGLE_MAPS_API_KEY when configured, with seamless
 * fallback to Google Maps public embed URL for zero-config academic demos.
 */
export function GoogleMapEmbed({
  title,
  address,
  latitude,
  longitude,
  height = 240,
}: GoogleMapEmbedProps) {
  const hasCoords =
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    String(latitude).trim() !== "" &&
    String(longitude).trim() !== "";

  const query = hasCoords
    ? `${latitude},${longitude}`
    : encodeURIComponent(address);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const embedSrc = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${query}&zoom=15`
    : `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}&travelmode=driving`;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <MapPin className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <span>{title}</span>
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
            Google Maps
          </span>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          Navegar por Voz (Google Maps)
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
      <iframe
        title={`Mapa Google Maps — ${title}`}
        src={embedSrc}
        width="100%"
        height={height}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block border-0"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2 text-xs text-slate-600">
        <span>{address}</span>
        {hasCoords && (
          <span className="font-mono text-[11px] text-slate-500">
            SRID 4326: {latitude}, {longitude}
          </span>
        )}
      </div>
    </div>
  );
}
