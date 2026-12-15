import { Image, ImageSourcePropType, View } from "react-native";

type TabIconProps = {
  source: ImageSourcePropType;
  focused: boolean;
};

export default function TabIcon({ source, focused }: TabIconProps) {
  return (
    <View
      className={`h-12 w-12 items-center justify-center rounded-full ${focused ? "bg-primary-500" : ""}`}
    >
      {/* style garante o tamanho: o PNG tem 60px e, na web, a classe perde para o tamanho do arquivo */}
      <Image source={source} tintColor="white" resizeMode="contain" style={{ width: 28, height: 28 }} />
    </View>
  );
}
