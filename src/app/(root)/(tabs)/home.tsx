import { useCallback, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { icons } from "@/constants/index";
import CustomButton from "@/components/CustomButton";
import GoogleTextInput from "@/components/GoogleTextInput";
import Map from "@/components/Map";
import { fetchAPI } from "@/lib/fetch";
import { setUser, useUser } from "@/lib/session";
import type { RecentPlace, SelectedPlace } from "@/types/types";

const VISIBLE_RECENTS = 5;

export default function Home() {
  const { name, email } = useLocalSearchParams<{
    name?: string;
    email?: string;
  }>();
  const user = useUser();
  const [destination, setDestination] = useState<SelectedPlace | null>(null);
  const [recents, setRecents] = useState<RecentPlace[]>([]);

  const loadRecents = useCallback(async () => {
    if (!user?.email) return;
    try {
      const { data } = await fetchAPI(
        `/(api)/recent-places?email=${encodeURIComponent(user.email)}`,
      );
      setRecents(data);
    } catch {
      // O histórico é um extra: se falhar, a Home continua funcionando.
    }
  }, [user?.email]);

  // Atualiza o histórico sempre que a Home aparece.
  useFocusEffect(
    useCallback(() => {
      loadRecents();
    }, [loadRecents]),
  );

  // Escolher um destino (pela busca ou pelo histórico) mostra o trajeto no mapa
  // e guarda o local no histórico (se já estava lá, ele sobe para o topo).
  const selectPlace = (place: SelectedPlace) => {
    setDestination(place);

    if (!user?.email) return;
    fetchAPI("/(api)/recent-places", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        address: place.address,
        latitude: place.latitude,
        longitude: place.longitude,
      }),
    })
      .then(loadRecents)
      .catch(() => {});
  };

  const removeRecent = (item: RecentPlace) => {
    if (!user?.email) return;
    setRecents((current) => current.filter((place) => place.id !== item.id));
    fetchAPI(
      `/(api)/recent-places?email=${encodeURIComponent(user.email)}&id=${item.id}`,
      { method: "DELETE" },
    ).catch(loadRecents);
  };

  const clearRecents = () => {
    if (!user?.email) return;
    setRecents([]);
    fetchAPI(`/(api)/recent-places?email=${encodeURIComponent(user.email)}&all=1`, {
      method: "DELETE",
    }).catch(loadRecents);
  };

  // Leva o destino escolhido para a aba de caronas, já como filtro de busca.
  // Usa só o nome principal (ex.: "Campinas") porque os endereços completos variam.
  const handleSearchRides = () => {
    if (!destination) return;
    router.push({
      pathname: "/(root)/(tabs)/caronas",
      params: {
        destination: destination.address.split(",")[0].trim(),
        t: String(Date.now()),
      },
    });
  };

  const handleSignOut = () => {
    setUser(null);
    router.replace({
      pathname: "/(auth)/logar",
    });
  };

  return (
    <SafeAreaView className="flex-1">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
      >
        <View className="w-full flex flex-row items-center justify-between my-5 px-5">
          <Text className="text-xl font-JakartaExtraBold capitalize">
            Olá, {user?.name || name || email}! 👋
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
          placeholder="Para onde você vai?"
          containerStyle="bg-white shadow-md shadow-neutral-300 rounded-full mx-5"
          resultsStyle="mx-5"
          selectedAddress={destination?.address ?? null}
          handlePress={selectPlace}
          onClear={() => setDestination(null)}
        />

        <Text className="text-xl font-JakartaBold mt-5 mb-3 px-5">
          {destination ? "Seu trajeto" : "Localização Atual"}
        </Text>

        <View className="mx-5 h-[300px] rounded-2xl overflow-hidden">
          <Map destination={destination} />
        </View>

        {destination && (
          <View className="mx-5 mt-4">
            <View className="bg-white rounded-2xl shadow-sm shadow-neutral-300 p-4 flex flex-row items-center">
              <Image source={icons.point} className="w-5 h-5 mr-3" resizeMode="contain" />
              <Text className="flex-1 text-base font-JakartaMedium" numberOfLines={2}>
                {destination.address}
              </Text>
            </View>

            <CustomButton
              title="Buscar caronas para este destino"
              onPress={handleSearchRides}
              className="mt-4"
            />
          </View>
        )}

        {recents.length > 0 && (
          <View className="mx-5 mt-6">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-xl font-JakartaBold">Locais recentes</Text>
              <TouchableOpacity onPress={clearRecents} hitSlop={8}>
                <Text className="text-sm font-JakartaBold text-[#D95826]">Limpar</Text>
              </TouchableOpacity>
            </View>

            {recents.slice(0, VISIBLE_RECENTS).map((item) => {
              const [main, ...rest] = item.address.split(",");
              const selected = destination?.address === item.address;

              return (
                <View
                  key={item.id}
                  className={`flex flex-row items-center bg-white rounded-2xl shadow-sm shadow-neutral-300 mb-2 border ${selected ? "border-[#D95826]" : "border-transparent"}`}
                >
                  <TouchableOpacity
                    onPress={() =>
                      selectPlace({
                        latitude: item.latitude,
                        longitude: item.longitude,
                        address: item.address,
                      })
                    }
                    className="flex-1 flex flex-row items-center px-4 py-3"
                  >
                    <Image source={icons.pin} className="w-5 h-5 mr-3" resizeMode="contain" />
                    <View className="flex-1">
                      <Text className="text-base font-JakartaSemiBold" numberOfLines={1}>
                        {main.trim()}
                      </Text>
                      {rest.length > 0 && (
                        <Text
                          className="text-xs font-JakartaMedium text-general-200"
                          numberOfLines={1}
                        >
                          {rest.join(",").trim()}
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => removeRecent(item)} className="p-4" hitSlop={4}>
                    <Image
                      source={icons.close}
                      tintColor="#9CA3AF"
                      className="w-3.5 h-3.5"
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
