import { Text, TextProps, StyleSheet } from "react-native";
import { Theme } from "@/theme";

type Variant =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "title"
  | "body"
  | "caption"
  | "small";

type Weight = "light" | "regular" | "medium" | "bold";

interface AppTextProps extends TextProps {
  variant?: Variant;
  weight?: Weight;
}

const fontFamily = {
  light: "SpaceGrotesk_300Light",
  regular: "SpaceGrotesk_400Regular",
  medium: "SpaceGrotesk_500Medium",
  bold: "SpaceGrotesk_700Bold",
} as const;

export function AppText({
  variant = "body",
  weight = "regular",
  style,
  children,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      style={[
        styles.base,
        {
          fontSize: Theme.typography.size[variant],
          lineHeight:
            Theme.typography.lineHeight[variant as keyof typeof Theme.typography.lineHeight] ??
            Theme.typography.lineHeight.body,
          fontFamily: fontFamily[weight],
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: Theme.colors.text,
  },
});