import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import Avatar from "@/components/Avatar";
import CustomButton from "@/components/CustomButton";
import { fetchAPI } from "@/lib/fetch";
import { useUser } from "@/lib/session";
import { formatChatListTime } from "@/lib/utils";
import type { ChatConversation } from "@/types/types";

// O servidor do Expo não mantém conexões abertas, então a lista é atualizada de tempos em tempos.
const POLL_MS = 5000;

export default function Chat() {
  const user = useUser();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await fetchAPI(
        `/(api)/messages?user=${encodeURIComponent(user.email)}`,
      );
      setConversations(data);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  // Atualiza ao abrir a aba e a cada poucos segundos enquanto ela estiver aberta.
  useFocusEffect(
    useCallback(() => {
      load();
      const timer = setInterval(load, POLL_MS);
      return () => clearInterval(timer);
    }, [load]),
  );

  const openConversation = (conversation: ChatConversation) => {
    router.push({
      pathname: "/(root)/conversa",
      params: { email: conversation.email, name: conversation.name },
    });
  };

  const emptyState = loading ? (
    <View className="items-center mt-10">
      <ActivityIndicator size="large" color="#D95826" />
    </View>
  ) : !user ? (
    <View className="items-center mt-10 px-6">
      <Text className="text-base font-JakartaSemiBold text-center">Você não está conectado</Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
        Entre na sua conta para ver as suas conversas.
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
        Não foi possível carregar as conversas
      </Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">{error}</Text>
      <CustomButton title="Tentar novamente" onPress={load} className="mt-5 px-8" />
    </View>
  ) : (
    <View className="items-center mt-10 px-6">
      <Text className="text-base font-JakartaSemiBold text-center">Nenhuma conversa ainda</Text>
      <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
        Comece uma conversa aqui ou toque em "Conversar com o motorista" em uma carona.
      </Text>
      <CustomButton
        title="Nova conversa"
        onPress={() => router.push("/(root)/nova-conversa")}
        className="mt-5 px-8"
      />
    </View>
  );

  return (
    <SafeAreaView className="flex-1">
      <View className="px-5 mt-5 mb-2 flex flex-row items-center justify-between">
        <Text className="text-2xl font-JakartaExtraBold">Chat</Text>

        {user && (
          <TouchableOpacity
            onPress={() => router.push("/(root)/nova-conversa")}
            className="bg-[#D95826] rounded-full px-4 py-2.5"
          >
            <Text className="text-white text-sm font-JakartaBold">Nova conversa</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(conversation) => conversation.email}
        className="px-5"
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        contentContainerStyle={{ paddingBottom: 130 }}
        ItemSeparatorComponent={() => <View className="h-[1px] bg-general-700" />}
        ListEmptyComponent={emptyState}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => openConversation(item)}
            className="flex flex-row items-center py-3"
          >
            <Avatar name={item.name} size={52} />

            <View className="flex-1 mx-3">
              <Text className="text-base font-JakartaBold" numberOfLines={1}>
                {item.name}
              </Text>
              <Text
                className={`text-sm ${item.unread > 0 ? "font-JakartaSemiBold text-black" : "font-JakartaMedium text-general-200"}`}
                numberOfLines={1}
              >
                {item.last_from_me ? "Você: " : ""}
                {item.last_message}
              </Text>
            </View>

            <View className="items-end">
              <Text className="text-xs font-JakartaMedium text-general-200">
                {formatChatListTime(item.last_at)}
              </Text>
              {item.unread > 0 && (
                <View className="mt-1 min-w-[20px] h-5 px-1.5 rounded-full bg-[#D95826] items-center justify-center">
                  <Text className="text-white text-xs font-JakartaBold">{item.unread}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
