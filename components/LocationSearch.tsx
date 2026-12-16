import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { icons } from "../constants";
import { searchPlaces } from "../lib/geoapify";
import type { LocationResult, SelectedPlace } from "../types/types";

const MIN_CHARS = 3;
const DEBOUNCE_MS = 400;

type LocationSearchProps = {
  placeholder?: string;
  icon?: any;
  initialValue?: string;
  /** Endereço escolhido fora do campo (ex.: pelo histórico); o campo passa a mostrá-lo. */
  selectedAddress?: string | null;
  /** Classes do campo de texto (a "barra"). */
  containerStyle?: string;
  /** Classes da lista de sugestões. */
  resultsStyle?: string;
  onSelect: (place: SelectedPlace) => void;
  /** Chamado quando o usuário apaga ou altera o texto depois de escolher um local. */
  onClear?: () => void;
};

export default function LocationSearch({
  placeholder = "Buscar local",
  icon,
  initialValue = "",
  selectedAddress = null,
  containerStyle = "",
  resultsStyle = "",
  onSelect,
  onClear,
}: LocationSearchProps) {
  const [query, setQuery] = useState(initialValue);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Evita uma nova busca quando o texto é preenchido ao escolher uma sugestão.
  const skipNextSearch = useRef(false);

  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false;
      return;
    }

    const text = query.trim();
    if (text.length < MIN_CHARS) {
      setResults([]);
      setMessage(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setMessage(null);
      try {
        const found = await searchPlaces(text, controller.signal);
        setResults(found);
        setMessage(found.length === 0 ? "Nenhum local encontrado. Tente outro nome ou endereço." : null);
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setResults([]);
        setMessage((error as Error).message || "Não foi possível buscar locais agora.");
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Quando o local é escolhido fora do campo (histórico), mostra o endereço no texto
  // sem disparar uma nova busca.
  useEffect(() => {
    // Só reage quando o endereço externo muda (por isso "query" não entra nas dependências).
    if (!selectedAddress || selectedAddress === query) return;
    skipNextSearch.current = true;
    setQuery(selectedAddress);
    setResults([]);
    setMessage(null);
  }, [selectedAddress]);

  const handleChange = (text: string) => {
    setQuery(text);
    onClear?.();
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setMessage(null);
    onClear?.();
  };

  const handleSelect = (place: LocationResult) => {
    if (place.address !== query) skipNextSearch.current = true;
    setQuery(place.address);
    setResults([]);
    setMessage(null);
    Keyboard.dismiss();
    onSelect({
      latitude: place.latitude,
      longitude: place.longitude,
      address: place.address,
    });
  };

  const showList = results.length > 0 || message !== null;

  return (
    <View>
      <View className={`flex flex-row items-center ${containerStyle}`}>
        {icon && <Image source={icon} className="w-5 h-5 ml-4" resizeMode="contain" />}

        <TextInput
          className="flex-1 py-4 px-3 text-[15px] font-JakartaMedium"
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={query}
          onChangeText={handleChange}
          autoCorrect={false}
          returnKeyType="search"
        />

        {loading ? (
          <View className="mr-4">
            <ActivityIndicator size="small" color="#D95826" />
          </View>
        ) : query.length > 0 ? (
          <TouchableOpacity onPress={handleClear} className="p-3 mr-1" hitSlop={8}>
            <Image
              source={icons.close}
              tintColor="#9CA3AF"
              className="w-4 h-4"
              resizeMode="contain"
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {showList && (
        <View
          className={`bg-white rounded-2xl shadow-md shadow-neutral-300 mt-2 overflow-hidden ${resultsStyle}`}
        >
          {results.map((place, index) => (
            <TouchableOpacity
              key={`${place.id}-${index}`}
              onPress={() => handleSelect(place)}
              className={`flex flex-row items-center px-4 py-3 ${index > 0 ? "border-t border-general-700" : ""}`}
            >
              <Image source={icons.pin} className="w-5 h-5 mr-3" resizeMode="contain" />
              <Text className="flex-1 text-sm font-JakartaMedium" numberOfLines={2}>
                {place.address}
              </Text>
            </TouchableOpacity>
          ))}

          {message && (
            <Text className="px-4 py-3 text-sm font-JakartaMedium text-general-200">
              {message}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
