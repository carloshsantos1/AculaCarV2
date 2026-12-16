import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import Avatar from "@/components/Avatar";
import CustomButton from "@/components/CustomButton";
import { fetchAPI } from "@/lib/fetch";
import { setUser, useUser } from "@/lib/session";

export default function Profile() {
  const user = useUser();
  const [ridesCount, setRidesCount] = useState<number | null>(null);
  const [bookingsCount, setBookingsCount] = useState<number | null>(null);

  // Atualiza a contagem sempre que a aba é aberta.
  useFocusEffect(
    useCallback(() => {
      if (!user?.email) return;

      let active = true;
      const email = encodeURIComponent(user.email);
      Promise.all([
        fetchAPI(`/(api)/rides?driver=${email}`),
        fetchAPI(`/(api)/bookings?passenger=${email}`),
      ])
        .then(([offered, booked]) => {
          if (!active) return;
          setRidesCount(offered.data.length);
          setBookingsCount(booked.data.length);
        })
        .catch(() => {
          if (!active) return;
          setRidesCount(null);
          setBookingsCount(null);
        });

      return () => {
        active = false;
      };
    }, [user?.email]),
  );

  const handleSignOut = () => {
    setUser(null);
    router.replace("/(auth)/logar");
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center px-8">
        <Text className="text-xl font-JakartaBold text-center">Você não está conectado</Text>
        <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-2">
          Entre na sua conta para ver o seu perfil.
        </Text>
        <CustomButton
          title="Entrar"
          onPress={() => router.replace("/(auth)/logar")}
          className="mt-6 px-10"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
      >
        <Text className="text-2xl font-JakartaExtraBold px-5 mt-5">Minha conta</Text>

        <View className="items-center mt-6">
          <Avatar name={user.name} size={96} />
          <Text className="text-2xl font-JakartaBold mt-4 capitalize">{user.name}</Text>
          <Text className="text-base font-JakartaMedium text-general-200 mt-1">{user.email}</Text>
        </View>

        <View className="mx-5 mt-8 bg-white rounded-2xl shadow-sm shadow-neutral-300 p-4">
          <View className="flex flex-row items-center justify-between mb-4">
            <Text className="text-base font-JakartaMedium text-gray-500">Nome</Text>
            <Text className="text-base font-JakartaSemiBold capitalize">{user.name}</Text>
          </View>

          <View className="flex flex-row items-center justify-between mb-4">
            <Text className="text-base font-JakartaMedium text-gray-500">E-mail</Text>
            <Text className="text-base font-JakartaSemiBold flex-shrink ml-4" numberOfLines={1}>
              {user.email}
            </Text>
          </View>

          <View className="flex flex-row items-center justify-between mb-4">
            <Text className="text-base font-JakartaMedium text-gray-500">Caronas oferecidas</Text>
            <Text className="text-base font-JakartaSemiBold">{ridesCount ?? "-"}</Text>
          </View>

          <View className="flex flex-row items-center justify-between">
            <Text className="text-base font-JakartaMedium text-gray-500">Reservas ativas</Text>
            <Text className="text-base font-JakartaSemiBold">{bookingsCount ?? "-"}</Text>
          </View>
        </View>

        <View className="mx-5 mt-6">
          <CustomButton
            title="Oferecer carona"
            onPress={() => router.push("/(root)/criar-carona")}
          />
          <CustomButton
            title="Minhas reservas"
            onPress={() => router.push("/(root)/minhas-reservas")}
            bgVariant="outline"
            textVariant="primary"
            className="mt-3 shadow-none"
          />
          <CustomButton
            title="Sair da conta"
            onPress={handleSignOut}
            bgVariant="outline"
            textVariant="primary"
            className="mt-3 shadow-none"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
