import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Map from "@/components/Map";
import useCurrentLocation from "@/hooks/useCurrentLocation";
import { toggleJoin, useRides } from "@/lib/rides";

export default function Home() {
  const { coords, error } = useCurrentLocation();
  const insets = useSafeAreaInsets();
  const ride = useRides().find((r) => r.joined);

  return (
    <View className="flex-1">
      <Map coords={coords} route={ride} />

      {ride && (
        <View className="absolute left-5 right-5 rounded-2xl bg-white p-4" style={{ top: insets.top + 12 }}>
          <Text className="font-JakartaBold text-secondary-900">
            {ride.from} → {ride.to}
          </Text>
          <TouchableOpacity onPress={() => toggleJoin(ride.id)} className="mt-2 items-center rounded-full bg-secondary-200 p-2">
            <Text className="font-JakartaBold text-secondary-900">Desistir</Text>
          </TouchableOpacity>
        </View>
      )}

      {error && !ride && (
        <View
          className="absolute left-5 right-5 rounded-2xl bg-white p-4"
          style={{ top: insets.top + 12 }}
        >
          <Text className="font-JakartaMedium text-secondary-900">{error}</Text>
        </View>
      )}
    </View>
  );
}
