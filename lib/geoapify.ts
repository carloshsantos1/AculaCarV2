import type { LocationResult } from "../types/types";

// Precisa ser lida assim (sem desestruturar) para o Expo embutir o valor do .env.
const API_KEY = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY;

// Restringe as sugestões a um país (código ISO de 2 letras). Use "" para buscar no mundo todo.
const COUNTRY_FILTER = "br";

/** Autocomplete de endereços/locais usando a API de geocodificação do Geoapify. */
export async function searchPlaces(
  text: string,
  signal?: AbortSignal,
): Promise<LocationResult[]> {
  if (!API_KEY) {
    throw new Error("Chave do Geoapify não configurada (EXPO_PUBLIC_GEOAPIFY_API_KEY).");
  }

  let url =
    "https://api.geoapify.com/v1/geocode/autocomplete" +
    `?text=${encodeURIComponent(text)}` +
    "&lang=pt&limit=5&format=json" +
    `&apiKey=${encodeURIComponent(API_KEY)}`;

  if (COUNTRY_FILTER) url += `&filter=countrycode:${COUNTRY_FILTER}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Não foi possível buscar locais (erro ${response.status}).`);
  }

  const data = await response.json();
  // format=json devolve "results"; o formato GeoJSON padrão devolveria "features".
  const items: any[] =
    data.results ?? (data.features ?? []).map((feature: any) => feature.properties);

  return items
    .filter((item) => typeof item.lat === "number" && typeof item.lon === "number")
    .map((item, index) => ({
      id: item.place_id ?? `${item.lat},${item.lon},${index}`,
      address: item.formatted ?? item.address_line1 ?? "Local sem nome",
      latitude: item.lat,
      longitude: item.lon,
    }));
}
