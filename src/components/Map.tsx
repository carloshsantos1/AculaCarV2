import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";

import { mapStyle } from "@/components/mapStyle";
import type { Coords } from "@/hooks/useCurrentLocation";
import useRoutePath, { Route } from "@/hooks/useRoutePath";

// Fortaleza: aparece enquanto a localização do usuário não chega
const DEFAULT_REGION = {
  latitude: -3.7319,
  longitude: -38.5267,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export type MapProps = {
  coords: Coords | null;
  route?: Route;
};

export default function Map({ coords, route }: MapProps) {
  const mapRef = useRef<MapView>(null);
  const ready = useRef(false);
  const path = useRoutePath(route);

  function centerOnUser() {
    if (!ready.current || !coords || route) return;
    mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 });
  }

  function showRoute() {
    if (!ready.current || path.length === 0) return;
    mapRef.current?.fitToCoordinates(path, { edgePadding: { top: 180, right: 60, bottom: 60, left: 60 } });
  }

  useEffect(centerOnUser, [coords, route]);
  useEffect(showRoute, [path]);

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
        showRoute();
      }}
    >
      {path.length > 0 && (
        <>
          <Polyline coordinates={path} strokeColor="#0286FF" strokeWidth={5} />
          <Marker coordinate={path[0]} title={route?.from} pinColor="green" />
          <Marker coordinate={path[path.length - 1]} title={route?.to} />
        </>
      )}
    </MapView>
  );
}
