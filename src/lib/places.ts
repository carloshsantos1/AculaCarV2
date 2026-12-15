import type { Coords } from "@/hooks/useCurrentLocation";

export type Place = Coords & { label: string };

// Fortaleza: referência quando não há localização do usuário
const DEFAULT_CENTER = { latitude: -3.7319, longitude: -38.5267 };
const RADIUS = 0.6; // em graus, cerca de 65 km para cada lado

// Photon (OpenStreetMap): gratuito, com uso moderado. Para produção, considere Google Places.
export async function searchPlaces(query: string, near: Coords | null, signal: AbortSignal): Promise<Place[]> {
  const { latitude, longitude } = near ?? DEFAULT_CENTER;
  const bbox = [longitude - RADIUS, latitude - RADIUS, longitude + RADIUS, latitude + RADIUS].join(",");
  const res = await fetch(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&lat=${latitude}&lon=${longitude}&bbox=${bbox}&limit=5`,
    { signal },
  );
  if (!res.ok) throw new Error("Falha na busca de locais");

  const { features } = await res.json();
  const places: Place[] = features.map(({ properties: p, geometry }: any) => {
    const street = [p.street, p.housenumber].filter(Boolean).join(", ");
    const parts = [p.name, street, p.district, p.city].filter(Boolean);
    return {
      label: [...new Set(parts)].join(" - "),
      longitude: geometry.coordinates[0],
      latitude: geometry.coordinates[1],
    };
  });
  return places.filter((place, i) => place.label && places.findIndex((o) => o.label === place.label) === i);
}
