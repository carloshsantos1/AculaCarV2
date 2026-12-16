import type { ReactNode } from "react";
import { Image, Text, View } from "react-native";
import Avatar from "./Avatar";
import { icons } from "../constants";
import { formatDeparture, formatPrice } from "../lib/utils";
import type { AvailableRide } from "../types/types";

type AvailableRideCardProps = {
  ride: AvailableRide;
  /** Destaca as caronas oferecidas pelo próprio usuário. */
  mine?: boolean;
  /** Área de ação abaixo do card (ex.: botão de reservar ou cancelar). */
  children?: ReactNode;
};

export default function AvailableRideCard({
  ride,
  mine = false,
  children,
}: AvailableRideCardProps) {
  const seatsLeft = Math.max(ride.seats - ride.booked_seats, 0);

  const seatsText = mine
    ? `${ride.booked_seats} de ${ride.seats} ${ride.seats === 1 ? "vaga reservada" : "vagas reservadas"}`
    : seatsLeft === 0
      ? "Sem vagas disponíveis"
      : seatsLeft === 1
        ? "1 vaga disponível"
        : `${seatsLeft} vagas disponíveis`;

  return (
    <View className="bg-white rounded-2xl shadow-sm shadow-neutral-300 p-4 mb-3">
      <View className="flex flex-row items-center">
        <Avatar name={ride.driver_name} size={44} />

        <View className="flex-1 mx-3">
          <Text className="text-base font-JakartaBold" numberOfLines={1}>
            {ride.driver_name}
          </Text>
          <Text className="text-sm font-JakartaMedium text-general-200">
            {formatDeparture(ride.departure_at)}
          </Text>
        </View>

        <Text className="text-lg font-JakartaExtraBold text-[#D95826]">
          {formatPrice(ride.price)}
        </Text>
      </View>

      <View className="mt-4 gap-y-3">
        <View className="flex flex-row items-center gap-x-2">
          <Image source={icons.to} className="w-5 h-5" resizeMode="contain" />
          <Text className="flex-1 text-base font-JakartaMedium" numberOfLines={1}>
            {ride.origin_address}
          </Text>
        </View>

        <View className="flex flex-row items-center gap-x-2">
          <Image source={icons.point} className="w-5 h-5" resizeMode="contain" />
          <Text className="flex-1 text-base font-JakartaMedium" numberOfLines={1}>
            {ride.destination_address}
          </Text>
        </View>
      </View>

      <View className="mt-4 bg-general-500 rounded-lg px-3 py-2 flex flex-row items-center justify-between">
        <Text className="text-sm font-JakartaMedium text-gray-500">{seatsText}</Text>

        {mine ? (
          <Text className="text-sm font-JakartaBold text-[#D95826]">Sua carona</Text>
        ) : ride.booked_by_me ? (
          <Text className="text-sm font-JakartaBold text-success-500">Reservada</Text>
        ) : null}
      </View>

      {children ? <View className="mt-3">{children}</View> : null}
    </View>
  );
}
