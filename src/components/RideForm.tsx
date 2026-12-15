import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";

import PlaceInput, { PlaceValue } from "@/components/PlaceInput";
import useCurrentLocation from "@/hooks/useCurrentLocation";
import { addRide, Role } from "@/lib/rides";

// converte "DD/MM/AAAA" + "HH:MM"; retorna null se for inválido ou no passado
function parseDate(date: string, time: string) {
  const d = date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const t = time.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!d || !t) return null;
  const result = new Date(+d[3], +d[2] - 1, +d[1], +t[1], +t[2]);
  return result.getDate() === +d[1] && result.getMonth() === +d[2] - 1 && result > new Date() ? result : null;
}

const Field = (props: TextInputProps) => (
  <TextInput className="mb-3 rounded-xl bg-secondary-100 p-4 font-Jakarta" placeholderTextColor="#999999" {...props} />
);

export default function RideForm({ role, onClose }: { role: Role; onClose: () => void }) {
  const [from, setFrom] = useState<PlaceValue>({ text: "" });
  const [to, setTo] = useState<PlaceValue>({ text: "" });
  const { coords } = useCurrentLocation();
  const [now, setNow] = useState(true);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [seats, setSeats] = useState("1");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const driver = role === "motorista";

  function submit() {
    const when = now ? null : parseDate(date, time);
    if (!from.text.trim() || !to.text.trim()) return setError("Informe a origem e o destino.");
    if ([from, to].some((v) => !v.place && !v.offline)) return setError("Escolha a origem e o destino nas sugestões.");
    if (!now && !when) return setError("Informe data e horário futuros (DD/MM/AAAA e HH:MM).");
    if (!(Number(seats) >= 1 && Number(seats) <= 6)) return setError("Use de 1 a 6.");
    addRide({ author: role, from: from.text.trim(), to: to.text.trim(), fromCoords: from.place, toCoords: to.place, when, seats: Number(seats), price: driver ? price.trim() : "" });
    onClose();
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end bg-black/40">
        <View className="max-h-[90%] rounded-t-3xl bg-white">
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20 }}>
          <Text className="mb-4 font-JakartaBold text-xl">{driver ? "Oferecer carona" : "Pedir carona"}</Text>
          <PlaceInput placeholder="De onde?" value={from} near={coords} onChange={setFrom} />
          <PlaceInput placeholder="Para onde?" value={to} near={coords} onChange={setTo} />

          <View className="mb-3 flex-row gap-2">
            {[true, false].map((option) => (
              <TouchableOpacity
                key={String(option)}
                onPress={() => setNow(option)}
                className={`flex-1 items-center rounded-full p-3 ${now === option ? "bg-primary-500" : "bg-secondary-200"}`}
              >
                <Text className={`font-JakartaSemiBold ${now === option ? "text-white" : ""}`}>{option ? "Agora" : "Agendar"}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {!now && (
            <>
              <Field placeholder="Data (DD/MM/AAAA)" value={date} onChangeText={setDate} />
              <Field placeholder="Horário (HH:MM)" value={time} onChangeText={setTime} />
            </>
          )}

          <Text className="mb-1 font-JakartaMedium">{driver ? "Vagas" : "Quantas pessoas"}</Text>
          <Field keyboardType="number-pad" value={seats} onChangeText={setSeats} />
          {driver && <Field placeholder="Ajuda de custo em R$ (opcional)" keyboardType="decimal-pad" value={price} onChangeText={setPrice} />}

          {!!error && <Text className="mb-3 text-danger-600">{error}</Text>}

          <TouchableOpacity onPress={submit} className="items-center rounded-full bg-primary-500 p-4">
            <Text className="font-JakartaBold text-white">Publicar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} className="items-center p-3">
            <Text className="font-JakartaMedium text-secondary-700">Voltar</Text>
          </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
