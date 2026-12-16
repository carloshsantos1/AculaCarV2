import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import AvailableRideCard from "@/components/AvailableRideCard";
import CustomButton from "@/components/CustomButton";
import { icons, images } from "@/constants/index";
import { fetchAPI } from "@/lib/fetch";
import { useUser } from "@/lib/session";
import { formatDeparture, formatPrice } from "@/lib/utils";
import type { AvailableRide } from "@/types/types";

const SEARCH_DELAY_MS = 400;

export default function Caronas() {
  const user = useUser();
  // "destination" chega da Home quando o usuário toca em "Buscar caronas para este destino".
  const params = useLocalSearchParams<{ destination?: string; t?: string }>();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [rides, setRides] = useState<AvailableRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservingId, setReservingId] = useState<number | null>(null);
  // Descarta respostas antigas quando o usuário continua digitando.
  const requestId = useRef(0);

  useEffect(() => {
    if (params.destination) {
      setDestination(params.destination);
      setOrigin("");
    }
  }, [params.destination, params.t]);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setFetching(true);
    setError(null);

    try {
      const query =
        `origin=${encodeURIComponent(origin.trim())}` +
        `&destination=${encodeURIComponent(destination.trim())}` +
        `&passenger=${encodeURIComponent(user?.email ?? "")}`;
      const { data } = await fetchAPI(`/(api)/rides?${query}`);
      if (id !== requestId.current) return;
      setRides(data);
    } catch (e) {
      if (id !== requestId.current) return;
      setError((e as Error).message);
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setFetching(false);
        setRefreshing(false);
      }
    }
  }, [origin, destination, user?.email]);

  // Busca ao abrir a aba (assim uma carona recém-criada aparece) e quando os filtros mudam.
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(load, SEARCH_DELAY_MS);
      return () => clearTimeout(timer);
    }, [load]),
  );

  const reserve = async (ride: AvailableRide) => {
    if (!user) {
      Alert.alert("Sessão expirada", "Entre novamente para reservar uma vaga.", [
        { text: "Entrar", onPress: () => router.replace("/(auth)/logar") },
      ]);
      return;
    }

    setReservingId(ride.id);
    try {
      await fetchAPI("/(api)/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ride_id: ride.id,
          passenger_name: user.name,
          passenger_email: user.email,
        }),
      });

      Alert.alert("Vaga reservada", "Sua vaga está garantida.", [
        { text: "Ver minhas reservas", onPress: () => router.push("/(root)/minhas-reservas") },
        { text: "OK" },
      ]);
    } catch (e) {
      Alert.alert("Não foi possível reservar", (e as Error).message);
    } finally {
      setReservingId(null);
      // Atualiza a lista: mostra a vaga ocupada (ou o motivo da falha, como carona lotada).
      load();
    }
  };

  const confirmReserve = (ride: AvailableRide) => {
    Alert.alert(
      "Reservar vaga?",
      `${ride.origin_address}\npara ${ride.destination_address}\n${formatDeparture(ride.departure_at)} - ${formatPrice(ride.price)}`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Reservar", onPress: () => reserve(ride) },
      ],
    );
  };

  const openChat = (ride: AvailableRide) => {
    router.push({
      pathname: "/(root)/conversa",
      params: { email: ride.driver_email, name: ride.driver_name },
    });
  };

  // Nas suas próprias caronas não há ação. O botão de reservar some nas que você já reservou.
  const renderAction = (ride: AvailableRide) => {
    if (ride.driver_email === user?.email) return null;

    const full = ride.booked_seats >= ride.seats;
    const busy = reservingId !== null;

    return (
      <View className="gap-y-2">
        {!ride.booked_by_me && (
          <CustomButton
            title={full ? "Sem vagas" : reservingId === ride.id ? "Reservando..." : "Reservar vaga"}
            onPress={() => confirmReserve(ride)}
            bgVariant={full ? "secondary" : "primary"}
            disabled={full || busy}
            className={full || busy ? "opacity-60" : ""}
          />
        )}
        <CustomButton
          title="Conversar com o motorista"
          onPress={() => openChat(ride)}
          bgVariant="outline"
          textVariant="primary"
          className="shadow-none"
        />
      </View>
    );
  };

  const clearFilters = () => {
    setOrigin("");
    setDestination("");
  };

  const hasFilters = origin !== "" || destination !== "";

  const emptyState = loading ? (
    <View className="items-center mt-10">
      <ActivityIndicator size="large" color="#D95826" />
    </View>
  ) : error ? (
    <View className="items-center mt-10 px-6">
      <Text className="text-base font-JakartaSemiBold text-center">
        Não foi possível carregar as caronas
      </Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
        {error}
      </Text>
      <CustomButton title="Tentar novamente" onPress={load} className="mt-5 px-8" />
    </View>
  ) : (
    <View className="items-center mt-6 px-6">
      <Image source={images.noResult} className="w-40 h-40" resizeMode="contain" />
      <Text className="text-base font-JakartaSemiBold text-center">
        Nenhuma carona encontrada
      </Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
        {hasFilters
          ? "Tente outro local ou limpe os filtros."
          : "Seja o primeiro a oferecer uma carona."}
      </Text>
      <CustomButton
        title="Oferecer carona"
        onPress={() => router.push("/(root)/criar-carona")}
        className="mt-5 px-8"
      />
    </View>
  );

  return (
    <SafeAreaView className="flex-1">
      <View className="px-5 mt-5 mb-4 flex flex-row items-center justify-between">
        <Text className="text-2xl font-JakartaExtraBold">Caronas</Text>

        <TouchableOpacity
          onPress={() => router.push("/(root)/criar-carona")}
          className="bg-[#D95826] rounded-full px-4 py-2.5"
        >
          <Text className="text-white text-sm font-JakartaBold">Oferecer carona</Text>
        </TouchableOpacity>
      </View>

      <View className="mx-5 mb-3 bg-white rounded-2xl shadow-sm shadow-neutral-300 px-4">
        <View className="flex flex-row items-center">
          <Image source={icons.to} className="w-5 h-5" resizeMode="contain" />
          <TextInput
            className="flex-1 py-3 px-3 text-[15px] font-JakartaMedium"
            placeholder="Saindo de"
            placeholderTextColor="#9CA3AF"
            value={origin}
            onChangeText={setOrigin}
            autoCorrect={false}
          />
        </View>

        <View className="h-[1px] bg-general-700" />

        <View className="flex flex-row items-center">
          <Image source={icons.point} className="w-5 h-5" resizeMode="contain" />
          <TextInput
            className="flex-1 py-3 px-3 text-[15px] font-JakartaMedium"
            placeholder="Indo para"
            placeholderTextColor="#9CA3AF"
            value={destination}
            onChangeText={setDestination}
            autoCorrect={false}
          />
        </View>
      </View>

      <View className="mx-5 mb-2 flex flex-row items-center justify-between">
        <Text className="text-sm font-JakartaMedium text-general-200">
          {fetching
            ? "Buscando..."
            : error
              ? ""
              : `${rides.length} ${rides.length === 1 ? "carona encontrada" : "caronas encontradas"}`}
        </Text>

        {hasFilters && (
          <TouchableOpacity onPress={clearFilters} hitSlop={8}>
            <Text className="text-sm font-JakartaBold text-[#D95826]">Limpar filtros</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={rides}
        keyExtractor={(ride) => String(ride.id)}
        renderItem={({ item }) => (
          <AvailableRideCard ride={item} mine={item.driver_email === user?.email}>
            {renderAction(item)}
          </AvailableRideCard>
        )}
        className="px-5"
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        contentContainerStyle={{ paddingBottom: 130 }}
        ListEmptyComponent={emptyState}
      />
    </SafeAreaView>
  );
}
