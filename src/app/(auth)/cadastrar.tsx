import { Text, ScrollView, View, Image, Alert } from "react-native";
import { icons, images } from "../../../constants";
import InputField from "@/components/InputField";
import { useState } from "react";
import CustomButton from "@/components/CustomButton";
import { Link, router } from "expo-router";
import OAuth from "@/components/OAuth";

import { fetchAPI } from "../../../lib/fetch";

export default function Cadastrar() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const onSignUpPress = async () => {
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      Alert.alert("Atenção", "As senhas não coincidem.");
      return;
    }

    setLoading(true);
    try {
      const result = await fetchAPI("/(api)/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });
      console.log("API OK:", result);
    } catch (e) {
      console.log("ERRO NA API:", e);
      Alert.alert("Erro na API", (e as Error).message);
      setLoading(false);
      return;
    }

    try {
      router.replace("/(auth)/logar");
    } catch (e) {
      console.log("ERRO NO REDIRECIONAMENTO:", e);
      Alert.alert("Erro ao abrir a Home", (e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1 bg-white">
        <View className="relative w-full h-[250px]">
          <Image
            source={images.sign_in_up_car}
            className="z-0 w-full h-[250px]"
          />
          <Text className="text-4xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
            Crie sua conta
          </Text>
        </View>

        <View className="p-5">
          <InputField
            label="Nome"
            placeholder="Seu nome"
            icon={icons.person}
            value={form.name}
            onChangeText={(value) => setForm({ ...form, name: value })}
          />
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
          <InputField
            label="Confirmar senha"
            placeholder="Repita sua senha"
            icon={icons.lock}
            secureTextEntry={true}
            value={form.confirmPassword}
            onChangeText={(value) =>
              setForm({ ...form, confirmPassword: value })
            }
          />
          {form.confirmPassword !== "" &&
            form.password !== form.confirmPassword && (
              <Text className="mb-2 text-sm text-red-500">
                As senhas não coincidem.
              </Text>
            )}

          <CustomButton
            title={loading ? "Cadastrando..." : "Cadastrar"}
            onPress={onSignUpPress}
            disabled={loading}
            className="mt-6"
          ></CustomButton>

          <OAuth />

          <Link href="/logar" asChild>
            <Text className="mt-10 text-center text-lg text-general-200">
              Já possui uma conta?{" "}
              <Text className="text-[#D95826]">Entrar</Text>
            </Text>
          </Link>
        </View>

        {/* Modal de verificação */}
      </View>
    </ScrollView>
  );
}
