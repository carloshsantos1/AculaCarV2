import { useEffect, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

import type { Coords } from "@/hooks/useCurrentLocation";
import { Place, searchPlaces } from "@/lib/places";

export type PlaceValue = { text: string; place?: Place; offline?: boolean };

type Props = {
  placeholder: string;
  value: PlaceValue;
  near: Coords | null;
  onChange: (value: PlaceValue) => void;
};

export default function PlaceInput({ placeholder, value, near, onChange }: Props) {
  const [results, setResults] = useState<Place[]>([]);
  const [status, setStatus] = useState("");
  const { text, place } = value;

  useEffect(() => {
    setResults([]);
    setStatus("");
    if (place || text.trim().length < 3) return;

    const controller = new AbortController();
    // espera o usuário parar de digitar antes de buscar
    const timer = setTimeout(async () => {
      try {
        const found = await searchPlaces(text.trim(), near, controller.signal);
        setResults(found);
        if (!found.length) setStatus("Nenhum local encontrado perto de você.");
      } catch {
        if (controller.signal.aborted) return;
        setStatus("Sem sugestões no momento. Vamos usar o texto digitado.");
        onChange({ text, offline: true });
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, place, near]);

  return (
    <View className="mb-3">
      <TextInput
        className="rounded-xl bg-secondary-100 p-4 font-Jakarta"
        placeholderTextColor="#999999"
        placeholder={placeholder}
        value={text}
        onChangeText={(next) => onChange({ text: next })}
      />
      {results.map((result) => (
        <TouchableOpacity
          key={result.label}
          onPress={() => onChange({ text: result.label, place: result })}
          className="border-b border-secondary-200 p-3"
        >
          <Text className="font-Jakarta text-secondary-900">{result.label}</Text>
        </TouchableOpacity>
      ))}
      {!!status && <Text className="p-2 font-Jakarta text-secondary-700">{status}</Text>}
    </View>
  );
}
