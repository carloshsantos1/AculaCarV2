import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import Avatar from "@/components/Avatar";
import CustomButton from "@/components/CustomButton";
import { icons } from "@/constants/index";
import { fetchAPI } from "@/lib/fetch";
import { useUser } from "@/lib/session";
import { formatClock } from "@/lib/utils";
import type { ChatMessage } from "@/types/types";

// Busca mensagens novas a cada poucos segundos enquanto a conversa está aberta.
const POLL_MS = 3000;
const MAX_LENGTH = 1000;

export default function Conversa() {
  const user = useUser();
  const { email, name } = useLocalSearchParams<{ email?: string; name?: string }>();
  const title = name || email || "Conversa";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  // Guarda o id da última mensagem para pedir só as novas nas próximas buscas.
  const lastId = useRef(0);

  useEffect(() => {
    lastId.current = messages.length > 0 ? messages[messages.length - 1].id : 0;
  }, [messages]);

  // Junta mensagens novas às que já estão na tela, sem duplicar.
  const merge = useCallback((incoming: ChatMessage[]) => {
    if (incoming.length === 0) return;
    setMessages((current) => {
      const known = new Set(current.map((message) => message.id));
      const fresh = incoming.filter((message) => !known.has(message.id));
      if (fresh.length === 0) return current;
      return [...current, ...fresh].sort((a, b) => a.id - b.id);
    });
  }, []);

  const fetchMessages = useCallback(async () => {
    if (!user || !email) return;

    const after = lastId.current;
    const { data } = await fetchAPI(
      `/(api)/messages?user=${encodeURIComponent(user.email)}` +
        `&with=${encodeURIComponent(email)}${after > 0 ? `&after=${after}` : ""}`,
    );
    merge(data);
  }, [user, email, merge]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const run = async () => {
        try {
          await fetchMessages();
          if (active) setOffline(false);
        } catch {
          if (active) setOffline(true);
        } finally {
          if (active) setLoading(false);
        }
      };

      run();
      const timer = setInterval(run, POLL_MS);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [fetchMessages]),
  );

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(root)/(tabs)/chat");
  };

  const send = async () => {
    const body = text.trim();
    if (!body || sending || !user || !email) return;

    setSending(true);
    try {
      const { data } = await fetchAPI("/(api)/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_email: user.email,
          recipient_email: email,
          body,
        }),
      });
      merge([data]);
      setText("");
    } catch (e) {
      Alert.alert("Mensagem não enviada", (e as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (!user || !email) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center px-8 bg-white">
        <Text className="text-xl font-JakartaBold text-center">
          {!user ? "Você não está conectado" : "Conversa não encontrada"}
        </Text>
        <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-2">
          {!user ? "Entre na sua conta para conversar." : "Volte e escolha uma conversa."}
        </Text>
        <CustomButton
          title={!user ? "Entrar" : "Voltar"}
          onPress={() => (!user ? router.replace("/(auth)/logar") : goBack())}
          className="mt-6 px-10"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-general-500">
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View className="flex flex-row items-center px-5 py-3 bg-white">
          <TouchableOpacity
            onPress={goBack}
            className="w-10 h-10 rounded-full bg-general-500 items-center justify-center mr-3"
          >
            <Image source={icons.backArrow} className="w-5 h-5" resizeMode="contain" />
          </TouchableOpacity>
          <Avatar name={title} size={40} />
          <Text className="flex-1 ml-3 text-lg font-JakartaBold" numberOfLines={1}>
            {title}
          </Text>
        </View>

        {offline && (
          <View className="bg-warning-200 px-5 py-2">
            <Text className="text-xs font-JakartaMedium text-warning-800">
              Sem conexão com o servidor. Tentando novamente...
            </Text>
          </View>
        )}

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#D95826" />
          </View>
        ) : messages.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-base font-JakartaSemiBold text-center">
              Nenhuma mensagem ainda
            </Text>
            <Text className="text-sm font-JakartaMedium text-general-200 text-center mt-1">
              Diga olá para {title}.
            </Text>
          </View>
        ) : (
          // A lista é invertida: a mensagem mais recente fica embaixo, junto do campo de texto.
          <FlatList
            data={[...messages].reverse()}
            inverted
            keyExtractor={(message) => String(message.id)}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const mine = item.sender_email === user.email;
              return (
                <View
                  className={`mb-2 max-w-[80%] rounded-2xl px-4 py-2 ${mine ? "self-end bg-[#D95826] rounded-br-md" : "self-start bg-white rounded-bl-md shadow-sm shadow-neutral-300"}`}
                >
                  <Text
                    className={`text-[15px] font-JakartaMedium ${mine ? "text-white" : "text-black"}`}
                  >
                    {item.body}
                  </Text>
                  <Text
                    className={`text-[10px] font-JakartaMedium mt-1 self-end ${mine ? "text-white/70" : "text-general-200"}`}
                  >
                    {formatClock(item.created_at)}
                  </Text>
                </View>
              );
            }}
          />
        )}

        <View className="flex flex-row items-end px-4 py-3 bg-white">
          <TextInput
            className="flex-1 max-h-28 bg-neutral-100 rounded-2xl px-4 py-3 text-[15px] font-JakartaMedium"
            placeholder="Escreva uma mensagem"
            placeholderTextColor="#9CA3AF"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={MAX_LENGTH}
          />
          <TouchableOpacity
            onPress={send}
            disabled={sending || text.trim() === ""}
            className={`ml-3 rounded-full bg-[#D95826] px-5 py-3 ${sending || text.trim() === "" ? "opacity-50" : ""}`}
          >
            <Text className="text-white text-[15px] font-JakartaBold">
              {sending ? "Enviando..." : "Enviar"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
