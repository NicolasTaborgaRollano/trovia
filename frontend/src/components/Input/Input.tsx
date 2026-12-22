import {
  ReactNode,
  useState,
} from "react";

import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

interface InputProps
  extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;

  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onRightIconPress?: () => void;
}

export function Input({
  style,
  label,
  error,
  helperText,
  required = false,

  leftIcon,
  rightIcon,
  onRightIconPress,

  onFocus,
  onBlur,

  ...props
}: InputProps) {
  const [
    focused,
    setFocused,
  ] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label && (
        <AppText
          variant="caption"
          weight="medium"
          style={styles.label}
        >
          {label}
          {required && " *"}
        </AppText>
      )}

      <View
        style={[
          styles.container,

          focused &&
            styles.focused,

          !!error &&
            styles.error,
        ]}
      >
        {leftIcon && (
          <View
            style={
              styles.leftIcon
            }
          >
            {leftIcon}
          </View>
        )}

        <TextInput
          {...props}
          style={[
            styles.input,

            Platform.OS === "web"
              ? ({
                  outline: "none",
                } as any)
              : null,

            style,
          ]}
          placeholderTextColor={
            Theme.colors
              .textSecondary
          }
          onFocus={(e) => {
            setFocused(true);

            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);

            onBlur?.(e);
          }}
        />

        {rightIcon && (
          <Pressable
            onPress={
              onRightIconPress
            }
            style={
              styles.rightIcon
            }
            hitSlop={10}
          >
            {rightIcon}
          </Pressable>
        )}
      </View>

      {!!error && (
        <AppText
          variant="caption"
          style={
            styles.errorText
          }
        >
          {error}
        </AppText>
      )}

      {!error &&
        helperText && (
          <AppText
            variant="small"
            style={
              styles.helperText
            }
          >
            {helperText}
          </AppText>
        )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    wrapper: {
      marginBottom:
        Theme.spacing.md,
    },

    label: {
      marginBottom:
        Theme.spacing.xs,

      color:
        Theme.colors.text,
    },

    container: {
      height: 35,

      borderWidth: 2,

      borderColor:
        Theme.colors.border,

      borderRadius: 30,

      paddingHorizontal:
        Theme.spacing.sm,

      flexDirection: "row",

      alignItems: "center",

      backgroundColor:
        Theme.colors.white,
    },

    focused: {
      borderColor:
        Theme.colors.primary,
    },

    error: {
      borderColor:
        Theme.colors.error,
    },

    leftIcon: {
      marginRight:
        Theme.spacing.xs,

      alignItems: "center",

      justifyContent:
        "center",
    },

    rightIcon: {
      marginLeft:
        Theme.spacing.xs,

      alignItems: "center",

      justifyContent:
        "center",
    },

    input: {
      flex: 1,

      color:
        Theme.colors.text,

      fontSize: 12,

      fontFamily:
        "SpaceGrotesk_400Regular",
    },

    errorText: {
      marginTop: 4,

      color:
        Theme.colors.error,
    },

    helperText: {
      marginTop: 4,

      color:
        Theme.colors
          .textSecondary,
    },
  });