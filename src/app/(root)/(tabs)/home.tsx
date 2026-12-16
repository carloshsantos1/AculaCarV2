import { Text, View, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { icons, images } from "@/constants/index";
import GoogleTextInput from "@/components/GoogleTextInput";
import Map from "@/components/Map";

export default function Home() {
  const { name, email } = useLocalSearchParams<{
    name: string;
    email: string;
  }>();

  const handleDestinationPress = () => {};

  const handleSignOut = () => {
    router.replace({
      pathname: "/(auth)/logar",
    });
  };

  return (
    <SafeAreaView className="flex-1 items-center">
      <View className="w-full flex flex-row items-center justify-between my-5 px-5">
        <Text className="text-xl font-JakartaExtraBold capitalize">
          Olá, {name || email}! 👋
        </Text>

        <TouchableOpacity
          onPress={handleSignOut}
          className="justify-center items-center w-10 h-10 rounded-full bg-white"
        >
          <Image source={icons.out} className="w-4 h-4" />
        </TouchableOpacity>
      </View>

      <GoogleTextInput
        icon={icons.search}
        containerStyle="bg-white shadow-md shadow-neutral-300 self-stretch p-5 rounded-full mx-5"
        handlePress={handleDestinationPress}
      />

      <>
        <Text className="text-xl font-JakartaBold mt-5 mb-3">
          Localização Atual
        </Text>
        <View className="self-stretch mx-5 h-[300px] rounded-2xl overflow-hidden">
          <Map />
        </View>
      </>
    </SafeAreaView>
  );
}
