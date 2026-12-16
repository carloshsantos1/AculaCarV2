import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import AvailableRideCard from "@/components/AvailableRideCard";
import CustomButton from "@/components/CustomButton";
import { icons, images } from "@/constants/index";
import { fetchAPI } from "@/lib/fetch";
import { useUser } from "@/lib/session";
import { formatDeparture } from "@/lib/utils";
import type { AvailableRide } from "@/types/types";

export default function MinhasReservas() {
  const user = useUser();
  const [rides, setRides] = useState<AvailableRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setError(null);
    try {
      const { data } = await fetchAPI(
        `/(api)/bookings?passenger=${encodeURIComponent(user.email)}`,
      );
      setRides(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  // Recarrega sempre que a tela aparece.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(root)/(tabs)/caronas");
  };

  const cancelBooking = async (ride: AvailableRide) => {
    if (!user) return;

    setCancelingId(ride.id);
    try {
      await fetchAPI(
        `/(api)/bookings?ride_id=${ride.id}&passenger=${encodeURIComponent(user.email)}`,
        { method: "DELETE" },
      );
    } catch (e) {
      Alert.alert("Não foi possível cancelar", (e as Error).message);
    } finally {
      setCancelingId(null);
      load();
    }
  };

  const confirmCancel = (ride: AvailableRide) => {
    Alert.alert(
      "Cancelar reserva?",
      `${ride.origin_address} para ${ride.destination_address}\n${formatDeparture(ride.departure_at)}\n\nA vaga volta a ficar disponível para outras pessoas.`,
      [
        { text: "Manter reserva", style: "cancel" },
        { text: "Cancelar reserva", style: "destructive", onPress: () => cancelBooking(ride) },
      ],
    );
  };

  const emptyState = loading ? (
    <View className="items-center mt-10">
      <ActivityIndicator size="large" color="#D95826" />
    </View>
  ) : !user ? (
    <View className="items-center mt-10 px-6">
      <Text className="text-base font-JakartaSemiBold text-center">Você não está conectado</Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
        Entre na sua conta para ver as suas reservas.
      </Text>
      <CustomButton
        title="Entrar"
        onPress={() => router.replace("/(auth)/logar")}
        className="mt-5 px-8"
      />
    </View>
  ) : error ? (
    <View className="items-center mt-10 px-6">
      <Text className="text-base font-JakartaSemiBold text-center">
        Não foi possível carregar as reservas
      </Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">{error}</Text>
      <CustomButton title="Tentar novamente" onPress={load} className="mt-5 px-8" />
    </View>
  ) : (
    <View className="items-center mt-6 px-6">
      <Image source={images.noResult} className="w-40 h-40" resizeMode="contain" />
      <Text className="text-base font-JakartaSemiBold text-center">
        Você ainda não reservou nenhuma carona
      </Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
        Suas próximas viagens aparecem aqui.
      </Text>
      <CustomButton
        title="Buscar caronas"
        onPress={() => router.replace("/(root)/(tabs)/caronas")}
        className="mt-5 px-8"
      />
    </View>
  );

  return (
    <SafeAreaView className="flex-1">
      <View className="flex flex-row items-center px-5 py-4">
        <TouchableOpacity
          onPress={goBack}
          className="w-10 h-10 rounded-full bg-general-500 items-center justify-center mr-3"
        >
          <Image source={icons.backArrow} className="w-5 h-5" resizeMode="contain" />
        </TouchableOpacity>
        <Text className="text-2xl font-JakartaExtraBold">Minhas reservas</Text>
      </View>

      <FlatList
        data={rides}
        keyExtractor={(ride) => String(ride.id)}
        renderItem={({ item }) => (
          <AvailableRideCard ride={item}>
            <View className="gap-y-2">
              <CustomButton
                title="Conversar com o motorista"
                onPress={() =>
                  router.push({
                    pathname: "/(root)/conversa",
                    params: { email: item.driver_email, name: item.driver_name },
                  })
                }
                className="shadow-none"
              />
              <CustomButton
                title={cancelingId === item.id ? "Cancelando..." : "Cancelar reserva"}
                onPress={() => confirmCancel(item)}
                bgVariant="outline"
                textVariant="primary"
                disabled={cancelingId !== null}
                className={`shadow-none ${cancelingId !== null ? "opacity-60" : ""}`}
              />
            </View>
          </AvailableRideCard>
        )}
        className="px-5"
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={emptyState}
      />
    </SafeAreaView>
  );
}
