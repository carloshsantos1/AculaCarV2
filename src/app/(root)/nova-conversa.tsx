import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Avatar from "@/components/Avatar";
import { icons } from "@/constants/index";
import { fetchAPI } from "@/lib/fetch";
import { useUser } from "@/lib/session";
import type { Contact } from "@/types/types";

const SEARCH_DELAY_MS = 350;

export default function NovaConversa() {
  const user = useUser();
  const [query, setQuery] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const { data } = await fetchAPI(
          `/(api)/contacts?exclude=${encodeURIComponent(user.email)}&q=${encodeURIComponent(query.trim())}`,
        );
        if (!active) return;
        setContacts(data);
        setError(null);
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    }, SEARCH_DELAY_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, user]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(root)/(tabs)/chat");
  };

  const startConversation = (contact: Contact) => {
    // "replace" para o botão voltar da conversa levar direto à lista de conversas.
    router.replace({
      pathname: "/(root)/conversa",
      params: { email: contact.email, name: contact.name },
    });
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
        <Text className="text-2xl font-JakartaExtraBold">Nova conversa</Text>
      </View>

      <View className="mx-5 mb-2 bg-neutral-100 rounded-full flex flex-row items-center">
        <Image source={icons.search} className="w-5 h-5 ml-4" resizeMode="contain" />
        <TextInput
          className="flex-1 py-3 px-3 text-[15px] font-JakartaMedium"
          placeholder="Buscar por nome ou e-mail"
          placeholderTextColor="#9CA3AF"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      <FlatList
        data={contacts}
        keyExtractor={(contact) => String(contact.id)}
        className="px-5"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
        ItemSeparatorComponent={() => <View className="h-[1px] bg-general-700" />}
        ListEmptyComponent={
          loading ? (
            <View className="items-center mt-10">
              <ActivityIndicator size="large" color="#D95826" />
            </View>
          ) : (
            <View className="items-center mt-10 px-6">
              <Text className="text-base font-JakartaSemiBold text-center">
                {error ? "Não foi possível carregar os contatos" : "Nenhum usuário encontrado"}
              </Text>
              <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
                {error ?? (!user ? "Entre na sua conta para conversar." : "Tente buscar por outro nome.")}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => startConversation(item)}
            className="flex flex-row items-center py-3"
          >
            <Avatar name={item.name} size={48} />
            <View className="flex-1 ml-3">
              <Text className="text-base font-JakartaBold" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-sm font-JakartaMedium text-general-200" numberOfLines={1}>
                {item.email}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
