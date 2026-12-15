import { Text, ScrollView, View, Image } from "react-native";
import { icons, images } from "../../../constants";
import InputField from "@/components/InputField";
import { useState } from "react";
import CustomButton from "@/components/CustomButton";
import { Link } from "expo-router";
import OAuth from "@/components/OAuth";

export default function Cadastrar() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const onSignInPress = async () => {};

  return (
    <ScrollView className="flex1 bg-white">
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
            title="Entrar"
            onPress={onSignInPress}
            className="mt-6"
          ></CustomButton>

          <OAuth />

          <Link href="/cadastrar" asChild>
            <Text className="mt-10 text-center text-lg text-general-200">
              Não possui uma conta?{" "}
              <Text className="text-[#D95826]">Cadastrar</Text>
            </Text>
          </Link>
        </View>

        {/* Modal de verificação */}
      </View>
    </ScrollView>
  );
}
