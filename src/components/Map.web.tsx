import { useEffect, useRef, useState } from "react";

import { mapStyle } from "./mapStyle";
import type { MapProps } from "./Map";

// react-native-maps não roda na web, então usamos o Google Maps do navegador.
// Com chave: mapa estilizado. Sem chave: mapa incorporado simples.
const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
const DEFAULT_CENTER = { lat: -3.7319, lng: -38.5267 };

let loading: Promise<void> | null = null;

function loadGoogleMaps() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&language=pt-BR&region=BR`;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error("Falha ao carregar o Google Maps"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export default function Map({ coords, route }: MapProps) {
  // o mapa incorporado do Google já desenha o trajeto, sem chave
  if (route) return <RouteMap {...route} />;
  return API_KEY ? <StyledMap coords={coords} /> : <EmbedMap coords={coords} />;
}

function StyledMap({ coords }: MapProps) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);

  useEffect(() => {
    loadGoogleMaps()
      .then(() => {
        const { google } = window as any;
        setMap(
          new google.maps.Map(container.current, {
            center: DEFAULT_CENTER,
            zoom: 13,
            styles: mapStyle,
            disableDefaultUI: true,
            zoomControl: true,
            clickableIcons: false,
          }),
        );
      })
      .catch(console.warn);
  }, []);

  useEffect(() => {
    if (!map || !coords) return;

    const { google } = window as any;
    const position = { lat: coords.latitude, lng: coords.longitude };
    const marker = new google.maps.Marker({
      map,
      position,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: "#0286FF",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 3,
      },
    });
    map.setCenter(position);
    map.setZoom(16);

    return () => marker.setMap(null);
  }, [map, coords]);

  return <div ref={container} style={{ flex: 1, width: "100%" }} />;
}

function EmbedMap({ coords }: MapProps) {
  const query = coords ? `${coords.latitude},${coords.longitude}` : "Fortaleza, CE";

  return (
    <iframe
      title="Mapa"
      src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${coords ? 16 : 13}&hl=pt-BR&output=embed`}
      style={{ flex: 1, border: 0, width: "100%" }}
    />
  );
}

function RouteMap({ from, to, fromCoords, toCoords }: NonNullable<MapProps["route"]>) {
  const place = (text: string, c?: { latitude: number; longitude: number }) =>
    encodeURIComponent(c ? `${c.latitude},${c.longitude}` : text.includes(",") ? text : `${text}, Fortaleza, CE`);

  return (
    <iframe
      title="Trajeto da corrida"
      src={`https://maps.google.com/maps?saddr=${place(from, fromCoords)}&daddr=${place(to, toCoords)}&hl=pt-BR&output=embed`}
      style={{ flex: 1, border: 0, width: "100%" }}
    />
  );
}
