import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import MapView, { Marker, type Region } from "react-native-maps";
import * as Location from "expo-location";
import type { SelectedPlace } from "../types/types";

type MapComponentProps = {
  /** Quando informado, mostra um marcador e enquadra o trajeto (você → destino). */
  destination?: SelectedPlace | null;
};

export default function Map({ destination = null }: MapComponentProps) {
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setError("Permissão de localização negada.");
          return;
        }

        const location = await Location.getCurrentPositionAsync({});
        setRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } catch (e) {
        setError("Não foi possível obter a localização.");
      }
    })();
  }, []);

  // Enquadra sua posição + destino; sem destino, volta para a sua posição.
  useEffect(() => {
    if (!ready || !region) return;

    if (destination) {
      mapRef.current?.fitToCoordinates(
        [
          { latitude: region.latitude, longitude: region.longitude },
          { latitude: destination.latitude, longitude: destination.longitude },
        ],
        { edgePadding: { top: 70, right: 70, bottom: 70, left: 70 }, animated: true },
      );
    } else {
      mapRef.current?.animateToRegion(region, 400);
    }
  }, [destination, ready, region]);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>{error}</Text>
      </View>
    );
  }

  if (!region) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <MapView
      ref={mapRef}
      style={{ width: "100%", height: "100%" }}
      initialRegion={region}
      showsUserLocation
      userInterfaceStyle="light"
      onMapReady={() => setReady(true)}
    >
      {destination && (
        <Marker
          coordinate={{
            latitude: destination.latitude,
            longitude: destination.longitude,
          }}
          title="Destino"
          description={destination.address}
        />
      )}
    </MapView>
  );
}
