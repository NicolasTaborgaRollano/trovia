import { Image, StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

type AuthHeaderProps = {
  title: string;
  subtitle: string;
};

export function AuthHeader({
  title,
  subtitle,
}: AuthHeaderProps) {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../../assets/images/Extras/trovia.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <AppText
        variant="h1"
        weight="bold"
        style={styles.title}
      >
        {title}
      </AppText>

      <AppText
        variant="body"
        style={styles.subtitle}
      >
        {subtitle}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: Theme.spacing.xl,
  },

  logo: {
    width: 100,
    height: 100,
    marginBottom: Theme.spacing.md,
  },

  title: {
    textAlign: "center",
    fontSize: 25,
    lineHeight: 36,
  },

  subtitle: {
    marginTop: Theme.spacing.xs,
    textAlign: "center",
    color: Theme.colors.textSecondary,
    maxWidth: 290,
    fontSize: 11,
    lineHeight: 15,
  },
});