import { Text, ScrollView, View, Image, Alert } from "react-native";
import { icons, images } from "../../../constants";
import InputField from "@/components/InputField";
import { useState } from "react";
import CustomButton from "@/components/CustomButton";
import { Link, router } from "expo-router";
import OAuth from "@/components/OAuth";
import { fetchAPI } from "../../../lib/fetch";
import { setUser } from "../../../lib/session";

export default function Logar() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const onSignInPress = async () => {
    if (!form.email || !form.password) {
      Alert.alert("Atenção", "Preencha email e senha.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await fetchAPI("/(api)/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      // Guarda o usuário para as outras telas (perfil, criar carona...).
      setUser({ id: data.id, name: data.name, email: data.email });

      router.replace({
        pathname: "/(root)/(tabs)/home",
        params: { name: data.name, email: data.email },
      });
    } catch (e) {
      Alert.alert("Erro", (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white" keyboardShouldPersistTaps="handled">
      <View className="flex-1 bg-white">
        <View className="relative w-full h-[250px]">
          <Image
            source={images.sign_in_up_car}
            className="z-0 w-full h-[250px]"
          />
          <Text className="text-4xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
            Bem-vindo de volta!
          </Text>
        </View>

        <View className="p-5">
          <InputField
            label="Email"
            placeholder="Seu email"
            icon={icons.email}
            value={form.email}
            onChangeText={(value) => setForm({ ...form, email: value })}
          />
          <InputField
            label="Senha"
            placeholder="Sua senha"
            icon={icons.lock}
            secureTextEntry={true}
            value={form.password}
            onChangeText={(value) => setForm({ ...form, password: value })}
          />

          <CustomButton
            title={loading ? "Entrando..." : "Entrar"}
            onPress={onSignInPress}
            disabled={loading}
            className="mt-6"
          />

          <OAuth />

          <Link href="/cadastrar" asChild>
            <Text className="mt-10 text-center text-lg text-general-200">
              Não possui uma conta?{" "}
              <Text className="text-[#D95826]">Cadastrar</Text>
            </Text>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}