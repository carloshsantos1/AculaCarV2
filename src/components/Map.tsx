import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";

import { mapStyle } from "@/components/mapStyle";
import type { Coords } from "@/hooks/useCurrentLocation";

// Fortaleza: aparece enquanto a localização do usuário não chega
const DEFAULT_REGION = {
  latitude: -3.7319,
  longitude: -38.5267,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export type MapProps = {
  coords: Coords | null;
};

export default function Map({ coords }: MapProps) {
  const mapRef = useRef<MapView>(null);
  const ready = useRef(false);

  function centerOnUser() {
    if (!ready.current || !coords) return;
    mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 });
  }

  useEffect(centerOnUser, [coords]);

  return (
    <MapView
      ref={mapRef}
      // no iPhone, o Google Maps exige development build; por isso só forçamos no Android
      provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
      customMapStyle={mapStyle}
      toolbarEnabled={false}
      style={{ flex: 1 }}
      initialRegion={DEFAULT_REGION}
      showsUserLocation
      onMapReady={() => {
        ready.current = true;
        centerOnUser();
      }}
    />
  );
}
