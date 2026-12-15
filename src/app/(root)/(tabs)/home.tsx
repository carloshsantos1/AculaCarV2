import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Map from "@/components/Map";
import useCurrentLocation from "@/hooks/useCurrentLocation";

export default function Home() {
  const { coords, error } = useCurrentLocation();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      <Map coords={coords} />

      {error && (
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
