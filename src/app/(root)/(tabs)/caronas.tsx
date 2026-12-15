import { useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import RideCard from "@/components/RideCard";
import RideForm from "@/components/RideForm";
import { Role, useRides } from "@/lib/rides";

export default function Caronas() {
  const rides = useRides();
  // provisório: quando houver login, o papel virá do perfil do usuário
  const [role, setRole] = useState<Role>("passageiro");
  const [onlyMine, setOnlyMine] = useState(false);
  const [open, setOpen] = useState(false);

  const list = rides.filter((r) => (onlyMine ? r.joined || (r.mine && r.author === role) : true));

  const chip = (label: string, active: boolean, onPress: () => void) => (
    <TouchableOpacity onPress={onPress} className={`rounded-full px-4 py-2 ${active ? "bg-primary-500" : "bg-white"}`}>
      <Text className={`font-JakartaSemiBold ${active ? "text-white" : "text-secondary-800"}`}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-general-500">
      <View className="gap-2 px-5 py-3">
        <Text className="font-JakartaBold text-2xl">Caronas</Text>
        <View className="flex-row gap-2">
          {chip("Sou passageiro", role === "passageiro", () => setRole("passageiro"))}
          {chip("Sou motorista", role === "motorista", () => setRole("motorista"))}
        </View>
        <View className="flex-row gap-2">
          {chip("Todas", !onlyMine, () => setOnlyMine(false))}
          {chip("Minhas", onlyMine, () => setOnlyMine(true))}
        </View>
      </View>

      <FlatList
        data={list}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RideCard ride={item} role={role} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 90 }}
        ListEmptyComponent={<Text className="mt-10 text-center text-secondary-700">Nenhuma carona por aqui.</Text>}
      />

      <TouchableOpacity
        accessibilityLabel="Adicionar carona"
        onPress={() => setOpen(true)}
        className="absolute bottom-4 right-5 h-16 w-16 items-center justify-center rounded-full bg-primary-500"
      >
        <Text className="text-4xl text-white">+</Text>
      </TouchableOpacity>

      {open && <RideForm role={role} onClose={() => setOpen(false)} />}
    </SafeAreaView>
  );
}
