import {
  Pressable,
  StyleSheet,
} from "react-native";

import {
  LogOut,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

interface LogoutButtonProps {
  onPress?: () => void;
}

export function LogoutButton({
  onPress,
}: LogoutButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel="Cerrar sesión"
      accessibilityState={{
        disabled: !onPress,
      }}
      style={({ pressed }) => [
        styles.container,

        pressed &&
          styles.pressed,
      ]}
    >
      <LogOut
        size={21}
        color="#D72D49"
        strokeWidth={2.2}
      />

      <AppText
        weight="bold"
        style={styles.text}
      >
        Cerrar sesión
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "auto",

    minHeight: 55,

    marginHorizontal: 10,

    marginBottom: 25,

    paddingHorizontal: 18,

    borderRadius: 18,

    backgroundColor: "#FFEAF0",

    flexDirection: "row",

    justifyContent: "center",

    alignItems: "center",

    gap: 10,
  },

  text: {
    fontSize: 15,

    lineHeight: 21,

    color: "#D72D49",
  },

  pressed: {
    opacity: 0.7,
  },
});