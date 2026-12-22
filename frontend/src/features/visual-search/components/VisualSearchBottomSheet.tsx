import {
  Animated,
  FlatList,
  PanResponder,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import {
  useEffect,
  useMemo,
  useRef,
} from "react";

import {
  ChevronDown,
  Search,
  X,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  VisualSearchProduct,
} from "../types";

import {
  SimilarProductCard,
} from "./SimilarProductCard";

interface VisualSearchBottomSheetProps {
  visible: boolean;

  productos:
    VisualSearchProduct[];

  onClose?: () => void;
}

export function VisualSearchBottomSheet({
  visible,
  productos,
  onClose,
}: VisualSearchBottomSheetProps) {
  const {
    height:
      screenHeight,
  } =
    useWindowDimensions();

  /*
   * =====================================================
   * ALTURAS
   * =====================================================
   */

  const maxHeight =
    screenHeight *
    0.92;

  const middleHeight =
    screenHeight *
    0.55;

  const collapsedHeight =
    155;

  /*
   * translateY = 0
   * significa completamente abierto.
   */

  const expandedY =
    0;

  const middleY =
    Math.max(
      0,
      maxHeight -
        middleHeight
    );

  const collapsedY =
    Math.max(
      0,
      maxHeight -
        collapsedHeight
    );

  const hiddenY =
    maxHeight +
    50;

  /*
   * =====================================================
   * ANIMACIÓN
   * =====================================================
   */

  const translateY =
    useRef(
      new Animated.Value(
        hiddenY
      )
    ).current;

  const currentY =
    useRef(
      hiddenY
    );

  const gestureStartY =
    useRef(
      hiddenY
    );

  /*
   * Mantener el valor actual
   * disponible para PanResponder.
   */

  useEffect(() => {
    const listener =
      translateY.addListener(
        ({
          value,
        }) => {
          currentY.current =
            value;
        }
      );

    return () => {
      translateY.removeListener(
        listener
      );
    };
  }, [
    translateY,
  ]);

  /*
   * =====================================================
   * ABRIR / CERRAR
   * =====================================================
   */

  useEffect(() => {
    if (
      visible
    ) {
      Animated.spring(
        translateY,
        {
          toValue:
            middleY,

          useNativeDriver:
            true,

          damping:
            24,

          stiffness:
            220,

          mass:
            0.9,
        }
      ).start();

      return;
    }

    Animated.timing(
      translateY,
      {
        toValue:
          hiddenY,

        duration:
          220,

        useNativeDriver:
          true,
      }
    ).start();
  }, [
    visible,
    middleY,
    hiddenY,
    translateY,
  ]);

  /*
   * =====================================================
   * SNAP
   * =====================================================
   */

  function snapTo(
    destination: number
  ) {
    Animated.spring(
      translateY,
      {
        toValue:
          destination,

        useNativeDriver:
          true,

        damping:
          24,

        stiffness:
          240,

        mass:
          0.9,
      }
    ).start();
  }

  /*
   * =====================================================
   * GESTO
   * =====================================================
   */

  const panResponder =
    useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder:
            () =>
              true,

          onMoveShouldSetPanResponder:
            (
              _event,
              gestureState
            ) =>
              Math.abs(
                gestureState.dy
              ) >
              3,

          onPanResponderGrant:
            () => {
              gestureStartY.current =
                currentY.current;
            },

          onPanResponderMove:
            (
              _event,
              gestureState
            ) => {
              const nextY =
                gestureStartY.current +
                gestureState.dy;

              const clampedY =
                Math.min(
                  collapsedY,
                  Math.max(
                    expandedY,
                    nextY
                  )
                );

              translateY.setValue(
                clampedY
              );
            },

          onPanResponderRelease:
            (
              _event,
              gestureState
            ) => {
              const position =
                currentY.current;

              /*
               * Swipe fuerte hacia arriba
               */

              if (
                gestureState.vy <
                -0.7
              ) {
                if (
                  position >
                  middleY
                ) {
                  snapTo(
                    middleY
                  );
                } else {
                  snapTo(
                    expandedY
                  );
                }

                return;
              }

              /*
               * Swipe fuerte hacia abajo
               */

              if (
                gestureState.vy >
                0.7
              ) {
                if (
                  position <
                  middleY
                ) {
                  snapTo(
                    middleY
                  );
                } else {
                  snapTo(
                    collapsedY
                  );
                }

                return;
              }

              /*
               * Buscar snap point
               * más cercano.
               */

              const snapPoints =
                [
                  expandedY,
                  middleY,
                  collapsedY,
                ];

              let closest =
                snapPoints[0];

              let smallestDistance =
                Math.abs(
                  position -
                    snapPoints[0]
                );

              for (
                const point
                of snapPoints
              ) {
                const distance =
                  Math.abs(
                    position -
                      point
                  );

                if (
                  distance <
                  smallestDistance
                ) {
                  smallestDistance =
                    distance;

                  closest =
                    point;
                }
              }

              snapTo(
                closest
              );
            },
        }),
      [
        collapsedY,
        middleY,
        translateY,
      ]
    );

  /*
   * =====================================================
   * CERRAR
   * =====================================================
   */

  function handleClose() {
    Animated.timing(
      translateY,
      {
        toValue:
          hiddenY,

        duration:
          200,

        useNativeDriver:
          true,
      }
    ).start(
      () => {
        onClose?.();
      }
    );
  }

  /*
   * =====================================================
   * NO RENDERIZAR
   * =====================================================
   */

  if (
    !visible
  ) {
    return null;
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          height:
            maxHeight,

          transform: [
            {
              translateY,
            },
          ],
        },
      ]}
    >
      {/*
       * =================================================
       * ÁREA ARRASTRABLE
       * =================================================
       */}

      <View
        {...panResponder.panHandlers}
        style={
          styles.dragArea
        }
      >
        <View
          style={
            styles.handle
          }
        />

        <View
          style={
            styles.header
          }
        >
          <View
            style={
              styles.headerText
            }
          >
            <AppText
              style={
                styles.title
              }
            >
              Productos similares
            </AppText>

            <AppText
              style={
                styles.subtitle
              }
            >
              {
                productos.length
              }{" "}
              resultados encontrados
            </AppText>
          </View>

          <Pressable
            onPress={
              handleClose
            }
            hitSlop={
              10
            }
            accessibilityRole="button"
            accessibilityLabel="Cerrar resultados"
            style={({
              pressed,
            }) => [
              styles.closeButton,

              pressed &&
                styles.pressed,
            ]}
          >
            <X
              size={20}
              color={
                Theme.colors.text
              }
            />
          </Pressable>
        </View>

        <View
          style={
            styles.swipeHint
          }
        >
          <ChevronDown
            size={15}
            color={
              Theme.colors.textMuted
            }
          />

          <AppText
            style={
              styles.swipeHintText
            }
          >
            Desliza para ver más
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * RESULTADOS
       * =================================================
       */}

      <FlatList
        data={
          productos
        }
        keyExtractor={(
          item
        ) =>
          item.id
        }
        renderItem={({
          item,
        }) => (
          <SimilarProductCard
            producto={
              item
            }
          />
        )}
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          productos.length >
          0
            ? styles.listContent
            : styles.emptyContent
        }
        ListEmptyComponent={
          <View
            style={
              styles.empty
            }
          >
            <View
              style={
                styles.emptyIcon
              }
            >
              <Search
                size={28}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <AppText
              style={
                styles.emptyTitle
              }
            >
              No encontramos productos similares
            </AppText>

            <AppText
              style={
                styles.emptyDescription
              }
            >
              Intenta tomar otra foto con el producto más visible.
            </AppText>
          </View>
        }
      />
    </Animated.View>
  );
}

const styles =
  StyleSheet.create({
    sheet: {
      position:
        "absolute",

      left:
        0,

      right:
        0,

      bottom:
        0,

      backgroundColor:
        Theme.colors.white,

      borderTopLeftRadius:
        26,

      borderTopRightRadius:
        26,

      shadowColor:
        "#000",

      shadowOffset: {
        width:
          0,

        height:
          -4,
      },

      shadowOpacity:
        0.16,

      shadowRadius:
        16,

      elevation:
        20,

      overflow:
        "hidden",

      zIndex:
        50,
    },

    dragArea: {
      paddingTop:
        10,

      paddingHorizontal:
        18,

      paddingBottom:
        8,

      backgroundColor:
        Theme.colors.white,
    },

    handle: {
      width:
        44,

      height:
        5,

      borderRadius:
        3,

      backgroundColor:
        Theme.colors.border,

      alignSelf:
        "center",

      marginBottom:
        13,
    },

    header: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        16,
    },

    headerText: {
      flex:
        1,
    },

    title: {
      fontSize:
        20,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    subtitle: {
      fontSize:
        12,

      color:
        Theme.colors.textSecondary,

      marginTop:
        3,
    },

    closeButton: {
      width:
        38,

      height:
        38,

      borderRadius:
        19,

      backgroundColor:
        Theme.colors.surface,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    swipeHint: {
      flexDirection:
        "row",

      alignItems:
        "center",

      alignSelf:
        "center",

      gap:
        3,

      marginTop:
        8,
    },

    swipeHintText: {
      fontSize:
        10,

      color:
        Theme.colors.textMuted,
    },

    listContent: {
      paddingHorizontal:
        16,

      paddingTop:
        10,

      paddingBottom:
        40,
    },

    emptyContent: {
      flexGrow:
        1,

      justifyContent:
        "center",
    },

    empty: {
      alignItems:
        "center",

      paddingHorizontal:
        30,

      paddingBottom:
        100,
    },

    emptyIcon: {
      width:
        58,

      height:
        58,

      borderRadius:
        29,

      backgroundColor:
        Theme.colors.surface,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginBottom:
        14,
    },

    emptyTitle: {
      fontSize:
        16,

      fontWeight:
        "700",

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    emptyDescription: {
      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",

      marginTop:
        6,
    },

    pressed: {
      opacity:
        0.7,
    },
  });