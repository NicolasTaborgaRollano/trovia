import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

type AuthFooterProps = {
  text: string;
  actionText: string;
  onPress: () => void;
};

export function AuthFooter({
  text,
  actionText,
  onPress,
}: AuthFooterProps) {
  return (
    <View style={styles.container}>
      <AppText
        variant="body"
        style={styles.text}
      >
        {text}{" "}
      </AppText>

      <Pressable onPress={onPress}>
        <AppText
          variant="body"
          weight="bold"
          style={[styles.text, styles.link]}
        >
          {actionText}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Theme.spacing.xl,
  },

  text: {
    fontSize: 13,
    lineHeight: 15,
  },

  link: {
    color: Theme.colors.primary,
  },
});