import * as Location from "expo-location";
import { useEffect, useState } from "react";

import type { Coords } from "@/hooks/useCurrentLocation";

export type Route = { from: string; to: string; fromCoords?: Coords; toCoords?: Coords };

async function geocode(address: string) {
  const full = address.includes(",") ? address : `${address}, Fortaleza, CE`;
  const [result] = await Location.geocodeAsync(full);
  if (!result) throw new Error(`Endereço não encontrado: ${address}`);
  return { latitude: result.latitude, longitude: result.longitude };
}

// Caminho pelas ruas usando o servidor público do OSRM (só para testes)
async function fetchPath(a: Coords, b: Coords): Promise<Coords[]> {
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${a.longitude},${a.latitude};${b.longitude},${b.latitude}?overview=full&geometries=geojson`,
    );
    const json = await res.json();
    return json.routes[0].geometry.coordinates.map(([longitude, latitude]: number[]) => ({ latitude, longitude }));
  } catch {
    return [a, b]; // sem rota: linha reta
  }
}

export default function useRoutePath(route?: Route) {
  const [path, setPath] = useState<Coords[]>([]);
  const from = route?.from;
  const to = route?.to;

  useEffect(() => {
    let active = true;
    setPath([]);
    if (!from || !to) return;

    (async () => {
      try {
        // usa o ponto escolhido; só converte o texto quando não há coordenadas
        if (!route?.fromCoords || !route?.toCoords) await Location.requestForegroundPermissionsAsync();
        const result = await fetchPath(
          route?.fromCoords ?? (await geocode(from)),
          route?.toCoords ?? (await geocode(to)),
        );
        if (active) setPath(result);
      } catch (error) {
        console.warn(error);
      }
    })();

    return () => {
      active = false;
    };
  }, [from, to]);

  return path;
}
