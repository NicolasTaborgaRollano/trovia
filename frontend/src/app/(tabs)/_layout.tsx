import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Tabs } from "expo-router";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Theme } from "@/theme";

const CAMERA_COLOR = "#7C3AED";

/*
 * =====================================================
 * TIPOS
 * =====================================================
 */

type TabName =
  | "home"
  | "explore"
  | "camera"
  | "notifications"
  | "profile";

type TabAnimationKeys = Record<
  TabName,
  number
>;

/*
 * =====================================================
 * HOOK DE ANIMACIÓN
 * =====================================================
 *
 * Al tocar una pestaña:
 *
 * 1. El ícono crece.
 * 2. Sube ligeramente.
 * 3. Vuelve con un rebote suave.
 *
 * Se anima únicamente el transform,
 * sin modificar las dimensiones del navbar.
 * =====================================================
 */

function useTabAnimation(
  animationKey: number,
  peakScale = 1.17
) {
  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const translateY = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    if (
      animationKey === 0
    ) {
      return;
    }

    scale.stopAnimation();

    translateY.stopAnimation();

    scale.setValue(1);

    translateY.setValue(0);

    const animation =
      Animated.sequence([
        Animated.parallel([
          Animated.timing(
            scale,
            {
              toValue:
                peakScale,

              duration: 135,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                true,
            }
          ),

          Animated.timing(
            translateY,
            {
              toValue: -8,

              duration: 135,

              easing:
                Easing.out(
                  Easing.cubic
                ),

              useNativeDriver:
                true,
            }
          ),
        ]),

        Animated.parallel([
          Animated.spring(
            scale,
            {
              toValue: 1,

              friction: 4,

              tension: 105,

              useNativeDriver:
                true,
            }
          ),

          Animated.spring(
            translateY,
            {
              toValue: 0,

              friction: 4,

              tension: 105,

              useNativeDriver:
                true,
            }
          ),
        ]),
      ]);

    animation.start();

    return () => {
      animation.stop();
    };
  }, [
    animationKey,
    peakScale,
    scale,
    translateY,
  ]);

  return {
    transform: [
      {
        translateY,
      },

      {
        scale,
      },
    ],
  };
}

/*
 * =====================================================
 * LAYOUT
 * =====================================================
 */

export default function TabsLayout() {
  const insets =
    useSafeAreaInsets();

  const bottomSpace =
    Math.max(
      insets.bottom,
      8
    );

  /*
   * Cada pestaña tiene su propio contador.
   *
   * Al incrementarlo, su ícono ejecuta
   * nuevamente la animación.
   *
   * Esto permite animar también una pestaña
   * que ya se encuentra seleccionada.
   */

  const [
    animationKeys,
    setAnimationKeys,
  ] = useState<TabAnimationKeys>({
    home: 0,

    explore: 0,

    camera: 0,

    notifications: 0,

    profile: 0,
  });

  function triggerTabAnimation(
    tab: TabName
  ) {
    setAnimationKeys(
      (current) => ({
        ...current,

        [tab]:
          current[tab] + 1,
      })
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor:
          Theme.colors.primary,

        tabBarInactiveTintColor:
          Theme.colors.textMuted,

        tabBarHideOnKeyboard:
          true,

        tabBarStyle: [
          styles.tabBar,

          {
            height:
              64 + bottomSpace,

            paddingBottom:
              bottomSpace,
          },
        ],

        tabBarLabelStyle:
          styles.tabBarLabel,

        tabBarItemStyle:
          styles.tabBarItem,
      }}
    >
      {/* HOME */}

      <Tabs.Screen
        name="home"
        listeners={{
          tabPress: () => {
            triggerTabAnimation(
              "home"
            );
          },
        }}
        options={{
          title: "Inicio",

          tabBarIcon: ({
            focused,
          }) => (
            <TabIcon
              icon={
                focused
                  ? "home"
                  : "home-outline"
              }
              focused={
                focused
              }
              animationKey={
                animationKeys.home
              }
            />
          ),
        }}
      />

      {/* EXPLORAR */}

      <Tabs.Screen
        name="explore"
        listeners={{
          tabPress: () => {
            triggerTabAnimation(
              "explore"
            );
          },
        }}
        options={{
          title: "Explorar",

          tabBarIcon: ({
            focused,
          }) => (
            <TabIcon
              icon="magnify"
              focused={
                focused
              }
              animationKey={
                animationKeys.explore
              }
            />
          ),
        }}
      />

      {/* CÁMARA */}

      <Tabs.Screen
        name="camera"
        listeners={{
          tabPress: () => {
            triggerTabAnimation(
              "camera"
            );
          },
        }}
        options={{
          title: "Cámara",

          tabBarIcon: () =>
            null,

          tabBarLabel: () =>
            null,

          tabBarButton: (
            props
          ) => {
            const focused =
              props
                .accessibilityState
                ?.selected ??
              false;

            return (
              <Pressable
                onPress={
                  props.onPress
                }
                onLongPress={
                  props.onLongPress
                }
                accessibilityRole="button"
                accessibilityLabel="Abrir cámara"
                accessibilityState={
                  props.accessibilityState
                }
                style={({
                  pressed,
                }) => [
                  styles.cameraTab,

                  pressed &&
                    styles.cameraPressed,
                ]}
              >
                <AnimatedCameraButton
                  focused={
                    focused
                  }
                  animationKey={
                    animationKeys.camera
                  }
                />
              </Pressable>
            );
          },
        }}
      />

      {/* NOTIFICACIONES */}

      <Tabs.Screen
        name="notifications"
        listeners={{
          tabPress: () => {
            triggerTabAnimation(
              "notifications"
            );
          },
        }}
        options={{
          title:
            "Notificaciones",

          tabBarIcon: ({
            focused,
          }) => (
            <TabIcon
              icon={
                focused
                  ? "bell"
                  : "bell-outline"
              }
              focused={
                focused
              }
              animationKey={
                animationKeys.notifications
              }
            />
          ),
        }}
      />

      {/* PERFIL */}

      <Tabs.Screen
        name="profile"
        listeners={{
          tabPress: () => {
            triggerTabAnimation(
              "profile"
            );
          },
        }}
        options={{
          title: "Perfil",

          tabBarIcon: ({
            focused,
          }) => (
            <TabIcon
              icon={
                focused
                  ? "account"
                  : "account-outline"
              }
              focused={
                focused
              }
              animationKey={
                animationKeys.profile
              }
            />
          ),
        }}
      />
    </Tabs>
  );
}

/*
 * =====================================================
 * ICONOS NORMALES
 * =====================================================
 */

interface TabIconProps {
  icon:
    | "home"
    | "home-outline"
    | "magnify"
    | "bell"
    | "bell-outline"
    | "account"
    | "account-outline";

  focused: boolean;

  animationKey: number;
}

function TabIcon({
  icon,
  focused,
  animationKey,
}: TabIconProps) {
  const animatedStyle =
    useTabAnimation(
      animationKey
    );

  return (
    <Animated.View
      style={[
        styles.iconWrapper,

        animatedStyle,
      ]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={23}
        color={
          focused
            ? Theme.colors
                .primary
            : Theme.colors
                .textMuted
        }
      />

      {focused && (
        <View
          style={
            styles.activeIndicator
          }
        />
      )}
    </Animated.View>
  );
}

/*
 * =====================================================
 * CÁMARA ANIMADA
 * =====================================================
 *
 * Se mantiene el diseño original:
 * tamaño, color, borde y sombra.
 *
 * Únicamente se anima el contenedor
 * para producir el zoom hacia arriba.
 * =====================================================
 */

interface AnimatedCameraButtonProps {
  focused: boolean;

  animationKey: number;
}

function AnimatedCameraButton({
  focused,
  animationKey,
}: AnimatedCameraButtonProps) {
  const animatedStyle =
    useTabAnimation(
      animationKey,
      1.12
    );

  return (
    <Animated.View
      style={[
        styles.cameraButton,

        focused &&
          styles.cameraButtonFocused,

        animatedStyle,
      ]}
    >
      <MaterialCommunityIcons
        name={
          focused
            ? "camera"
            : "camera-outline"
        }
        size={29}
        color="#FFFFFF"
      />
    </Animated.View>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles =
  StyleSheet.create({
    tabBar: {
      paddingTop: 7,

      backgroundColor:
        Theme.colors.white,

      borderTopWidth: 1,

      borderTopColor:
        Theme.colors.border,

      elevation: 0,
    },

    tabBarItem: {
      paddingTop: 1,
    },

    tabBarLabel: {
      fontSize: 10,

      fontWeight: "600",

      marginTop: 1,
    },

    /*
     * ICONOS
     */

    iconWrapper: {
      width: 34,

      height: 29,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    activeIndicator: {
      position:
        "absolute",

      bottom: -3,

      width: 4,

      height: 4,

      borderRadius: 2,

      backgroundColor:
        Theme.colors.primary,
    },

    /*
     * CÁMARA — ACCIÓN PRINCIPAL
     */

    cameraTab: {
      flex: 1,

      height: "100%",

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    cameraButton: {
      width: 56,

      height: 56,

      borderRadius: 28,

      backgroundColor:
        CAMERA_COLOR,

      justifyContent:
        "center",

      alignItems:
        "center",

      borderWidth: 4,

      borderColor:
        "#FFFFFF",

      elevation: 4,

      shadowColor:
        "#000000",

      shadowOffset: {
        width: 0,
        height: 3,
      },

      shadowOpacity: 0.14,

      shadowRadius: 6,
    },

    cameraButtonFocused: {
      width: 58,

      height: 58,

      borderRadius: 29,
    },

    cameraPressed: {
      opacity: 0.75,
    },
  });