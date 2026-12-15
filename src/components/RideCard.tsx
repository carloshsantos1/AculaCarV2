import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

import { removeRide, Ride, Role, toggleJoin, useRides } from "@/lib/rides";

export default function RideCard({ ride, role }: { ride: Ride; role: Role }) {
  const offer = ride.author === "motorista";
  const left = (offer ? ride.seats : 1) - ride.accepted;
  const mine = ride.mine && ride.author === role;
  // qualquer corrida de outra pessoa pode ser aceita, desde que não haja outra aceita
  const busy = useRides().some((r) => r.joined);
  const canJoin = !mine && (ride.joined || (!busy && left > 0));

  function handlePress() {
    toggleJoin(ride.id);
    if (!ride.joined) router.navigate("/(root)/(tabs)/home");
  }

  return (
    <View className="mb-3 rounded-2xl bg-white p-4">
      <Text className="font-JakartaSemiBold text-primary-500">
        {offer ? "Carona oferecida" : "Chamado de passageiro"}
        {mine ? " · sua" : ""}
      </Text>
      <Text className="mt-1 font-JakartaBold text-lg text-secondary-900">
        {ride.from} → {ride.to}
      </Text>
      <Text className="font-Jakarta text-secondary-700">
        {ride.when ? ride.when.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "Agora"}
        {offer ? ` · ${left} vaga(s)` : ` · ${ride.seats} pessoa(s)`}
        {ride.price ? ` · R$ ${ride.price}` : ""}
      </Text>

      {mine && (
        <>
          {ride.accepted > 0 && <Text className="mt-2 font-JakartaMedium text-success-600">Aceita!</Text>}
          <TouchableOpacity onPress={() => removeRide(ride.id)} className="mt-3 items-center rounded-full bg-danger-100 p-3">
            <Text className="font-JakartaBold text-danger-700">Cancelar</Text>
          </TouchableOpacity>
        </>
      )}

      {canJoin && (
        <TouchableOpacity
          onPress={handlePress}
          className={`mt-3 items-center rounded-full p-3 ${ride.joined ? "bg-secondary-200" : "bg-primary-500"}`}
        >
          <Text className={`font-JakartaBold ${ride.joined ? "text-secondary-900" : "text-white"}`}>
            {ride.joined ? "Desistir" : "Aceitar"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
