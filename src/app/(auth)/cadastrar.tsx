import { Text, ScrollView, View } from "react-native";

export default function Cadastrar() {
  return (
    <ScrollView className="flex1 bg-white">
      <View className="flex-1 bg-white">
        <Text className="text-2xl text-black font-JakartaSemiBold absolute bottom-t left-5">Crie sua conta</Text>
      </View>
    </ScrollView>
  );
}