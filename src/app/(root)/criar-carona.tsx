import { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import CustomButton from "@/components/CustomButton";
import InputField from "@/components/InputField";
import LocationSearch from "@/components/LocationSearch";
import { icons } from "@/constants/index";
import { fetchAPI } from "@/lib/fetch";
import { useUser } from "@/lib/session";
import {
  formatDateBR,
  maskDate,
  maskTime,
  parseDateTimeBR,
} from "@/lib/utils";
import type { SelectedPlace } from "@/types/types";

const MAX_SEATS = 8;
const SEARCH_BAR = "bg-neutral-100 rounded-full border border-neutral-100";

export default function CriarCarona() {
  const user = useUser();

  const [origin, setOrigin] = useState<SelectedPlace | null>(null);
  const [destination, setDestination] = useState<SelectedPlace | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(root)/(tabs)/caronas");
  };

  const setQuickDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    setDate(formatDateBR(d));
  };

  const onSubmit = async () => {
    if (!user) {
      Alert.alert("Sessão expirada", "Entre novamente para oferecer uma carona.", [
        { text: "Entrar", onPress: () => router.replace("/(auth)/logar") },
      ]);
      return;
    }
    if (!origin) {
      Alert.alert("Atenção", "Escolha o local de partida em uma das sugestões da lista.");
      return;
    }
    if (!destination) {
      Alert.alert("Atenção", "Escolha o destino em uma das sugestões da lista.");
      return;
    }
    if (origin.address === destination.address) {
      Alert.alert("Atenção", "A partida e o destino precisam ser diferentes.");
      return;
    }

    const departure = parseDateTimeBR(date, time);
    if (!departure) {
      Alert.alert("Atenção", "Informe uma data (DD/MM/AAAA) e um horário (HH:MM) válidos.");
      return;
    }
    if (departure.getTime() < Date.now()) {
      Alert.alert("Atenção", "A saída precisa ser em uma data e horário futuros.");
      return;
    }

    const value = price.trim() === "" ? 0 : Number(price.replace(",", "."));
    if (!Number.isFinite(value) || value < 0) {
      Alert.alert("Atenção", "Informe um valor válido (ou deixe vazio para carona gratuita).");
      return;
    }

    setSaving(true);
    try {
      await fetchAPI("/(api)/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driver_name: user.name,
          driver_email: user.email,
          origin_address: origin.address,
          origin_latitude: origin.latitude,
          origin_longitude: origin.longitude,
          destination_address: destination.address,
          destination_latitude: destination.latitude,
          destination_longitude: destination.longitude,
          departure_at: departure.toISOString(),
          seats,
          price: value,
        }),
      });

      Alert.alert("Carona publicada", "Ela já aparece na lista de caronas.", [
        { text: "Ver caronas", onPress: () => router.replace("/(root)/(tabs)/caronas") },
      ]);
    } catch (e) {
      Alert.alert("Não foi possível publicar", (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex flex-row items-center px-5 py-4">
        <TouchableOpacity
          onPress={goBack}
          className="w-10 h-10 rounded-full bg-general-500 items-center justify-center mr-3"
        >
          <Image source={icons.backArrow} className="w-5 h-5" resizeMode="contain" />
        </TouchableOpacity>
        <Text className="text-2xl font-JakartaExtraBold">Oferecer carona</Text>
      </View>

      <ScrollView
        className="flex-1 px-5"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="my-2">
          <Text className="text-lg font-JakartaSemiBold mb-1">Saindo de</Text>
          <Text className="text-xs font-JakartaMedium text-general-200 mb-3">
            Digite e escolha uma opção da lista.
          </Text>
          <LocationSearch
            icon={icons.to}
            placeholder="Local de partida"
            containerStyle={SEARCH_BAR}
            onSelect={setOrigin}
            onClear={() => setOrigin(null)}
          />
        </View>

        <View className="my-2">
          <Text className="text-lg font-JakartaSemiBold mb-1">Indo para</Text>
          <Text className="text-xs font-JakartaMedium text-general-200 mb-3">
            Digite e escolha uma opção da lista.
          </Text>
          <LocationSearch
            icon={icons.point}
            placeholder="Destino"
            containerStyle={SEARCH_BAR}
            onSelect={setDestination}
            onClear={() => setDestination(null)}
          />
        </View>

        <View className="flex flex-row gap-x-3 mt-2">
          <View className="flex-1">
            <InputField
              label="Data"
              placeholder="DD/MM/AAAA"
              keyboardType="number-pad"
              maxLength={10}
              value={date}
              onChangeText={(value) => setDate(maskDate(value))}
            />
          </View>
          <View className="flex-1">
            <InputField
              label="Horário"
              placeholder="HH:MM"
              keyboardType="number-pad"
              maxLength={5}
              value={time}
              onChangeText={(value) => setTime(maskTime(value))}
            />
          </View>
        </View>

        <View className="flex flex-row gap-x-2 mb-2">
          <TouchableOpacity
            onPress={() => setQuickDate(0)}
            className="bg-general-500 rounded-full px-4 py-2"
          >
            <Text className="text-sm font-JakartaSemiBold">Hoje</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setQuickDate(1)}
            className="bg-general-500 rounded-full px-4 py-2"
          >
            <Text className="text-sm font-JakartaSemiBold">Amanhã</Text>
          </TouchableOpacity>
        </View>

        <View className="my-2">
          <Text className="text-lg font-JakartaSemiBold mb-3">Vagas</Text>
          <View className="flex flex-row items-center">
            <TouchableOpacity
              onPress={() => setSeats((current) => Math.max(1, current - 1))}
              className="w-11 h-11 rounded-full bg-neutral-100 items-center justify-center"
            >
              <Text className="text-2xl font-JakartaBold">-</Text>
            </TouchableOpacity>
            <Text className="mx-6 text-2xl font-JakartaBold">{seats}</Text>
            <TouchableOpacity
              onPress={() => setSeats((current) => Math.min(MAX_SEATS, current + 1))}
              className="w-11 h-11 rounded-full bg-neutral-100 items-center justify-center"
            >
              <Text className="text-2xl font-JakartaBold">+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <InputField
          label="Valor por pessoa (R$)"
          placeholder="0,00 (vazio = gratuita)"
          icon={icons.dollar}
          keyboardType="decimal-pad"
          value={price}
          onChangeText={setPrice}
        />

        <CustomButton
          title={saving ? "Publicando..." : "Publicar carona"}
          onPress={onSubmit}
          disabled={saving}
          className="mt-6"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
