import { Text, View } from "react-native";

const COLORS = ["#D95826", "#DF9419", "#2F855A", "#475A99", "#9B2C2C", "#6A85E6"];

const colorFor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return COLORS[hash % COLORS.length];
};

export const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
};

type AvatarProps = {
  name: string;
  size?: number;
  online?: boolean;
};

export default function Avatar({ name, size = 48, online = false }: AvatarProps) {
  return (
    <View style={{ width: size, height: size }}>
      <View
        className="items-center justify-center"
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colorFor(name),
        }}
      >
        <Text style={{ fontSize: size * 0.38 }} className="font-JakartaBold text-white">
          {initialsOf(name)}
        </Text>
      </View>

      {online && (
        <View className="absolute right-0 bottom-0 w-3.5 h-3.5 rounded-full bg-general-400 border-2 border-white" />
      )}
    </View>
  );
}
