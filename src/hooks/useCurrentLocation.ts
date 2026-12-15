import * as Location from "expo-location";
import { useEffect, useState } from "react";

export type Coords = {
  latitude: number;
  longitude: number;
};

export default function useCurrentLocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          setError("Permita o acesso à localização para ver onde você está.");
          return;
        }

        const { coords } = await Location.getCurrentPositionAsync({});
        setCoords({ latitude: coords.latitude, longitude: coords.longitude });
      } catch {
        setError("Não foi possível obter sua localização. Verifique se o GPS está ligado.");
      }
    }

    load();
  }, []);

  return { coords, error };
}
