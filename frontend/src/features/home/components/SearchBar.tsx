import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  useRef,
} from "react";

import {
  router,
} from "expo-router";

import {
  Search,
  SlidersHorizontal,
} from "lucide-react-native";

import {
  Theme,
} from "@/theme";

const SEARCH_BACKGROUND = "#FCFCFC";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  showFilter?: boolean;
}

export function SearchBar({
  value,
  onChange,
  showFilter = true,
}: SearchBarProps) {
  /*
   * =====================================================
   * ANIMACIÓN DEL BUSCADOR
   * =====================================================
   */

  const searchPulse = useRef(
    new Animated.Value(0)
  ).current;

  const searchAnimation = useRef<
    Animated.CompositeAnimation | null
  >(null);

  const searchScale =
    searchPulse.interpolate({
      inputRange: [
        0,
        1,
      ],

      outputRange: [
        1,
        0.975,
      ],
    });

  const searchBorderColor =
    searchPulse.interpolate({
      inputRange: [
        0,
        1,
      ],

      outputRange: [
        Theme.colors.border,
        Theme.colors.primary,
      ],
    });

  function animateSearch() {
    searchAnimation.current?.stop();

    searchPulse.setValue(0);

    searchAnimation.current =
      Animated.sequence([
        Animated.timing(
          searchPulse,
          {
            toValue: 1,

            duration: 135,

            easing:
              Easing.out(
                Easing.cubic
              ),

            useNativeDriver: false,
          }
        ),

        Animated.timing(
          searchPulse,
          {
            toValue: 0,

            duration: 260,

            easing:
              Easing.out(
                Easing.back(1.2)
              ),

            useNativeDriver: false,
          }
        ),
      ]);

    searchAnimation.current.start();
  }

  /*
   * =====================================================
   * ANIMACIÓN DEL BOTÓN DE FILTROS
   * =====================================================
   *
   * 1. El botón crece.
   * 2. En el punto máximo abre filtros.
   * 3. Regresa a su tamaño original.
   *
   * La navegación NO espera
   * a que termine el rebote.
   * =====================================================
   */

  const filterScale = useRef(
    new Animated.Value(1)
  ).current;

  const filterNavigating = useRef(
    false
  );

  function handleFiltersPress() {
    if (
      filterNavigating.current
    ) {
      return;
    }

    filterNavigating.current = true;

    filterScale.stopAnimation();

    filterScale.setValue(1);

    /*
     * PRIMERA FASE:
     * Zoom hacia delante.
     */

    Animated.timing(
      filterScale,
      {
        toValue: 1.18,

        duration: 105,

        easing:
          Easing.out(
            Easing.cubic
          ),

        useNativeDriver: true,
      }
    ).start(
      ({ finished }) => {
        if (!finished) {
          filterNavigating.current = false;

          filterScale.setValue(1);

          return;
        }

        /*
         * SEGUNDA FASE:
         * Abrir filtros ahora.
         *
         * El ícono todavía está
         * en su tamaño máximo.
         */

        router.push("/filtros");

        /*
         * TERCERA FASE:
         * Regresar suavemente.
         */

        Animated.spring(
          filterScale,
          {
            toValue: 1,

            friction: 5,

            tension: 150,

            useNativeDriver: true,
          }
        ).start(() => {
          filterNavigating.current = false;
        });
      }
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.searchContainer,

          {
            borderColor:
              searchBorderColor,

            transform: [
              {
                scale:
                  searchScale,
              },
            ],
          },
        ]}
      >
        <Search
          size={19}
          color={
            Theme.colors.textSecondary
          }
          strokeWidth={2}
        />

        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={animateSearch}
          style={[
            styles.input,

            Platform.OS === "web"
              ? ({
                  outline: "none",
                } as any)
              : null,
          ]}
          placeholder="¿Qué estás buscando?"
          placeholderTextColor={
            Theme.colors.textMuted
          }
          returnKeyType="search"
        />

        {showFilter && (
          <Animated.View
            style={{
              transform: [
                {
                  scale:
                    filterScale,
                },
              ],
            }}
          >
            <Pressable
              style={({
                pressed,
              }) => [
                styles.filterButton,

                pressed &&
                  styles.filterButtonPressed,
              ]}
              onPress={
                handleFiltersPress
              }
              accessibilityRole="button"
              accessibilityLabel="Abrir filtros"
              hitSlop={8}
            >
              <SlidersHorizontal
                size={19}
                color={
                  Theme.colors.primary
                }
                strokeWidth={2}
              />
            </Pressable>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,

    backgroundColor:
      SEARCH_BACKGROUND,
  },

  searchContainer: {
    height: 48,

    flexDirection: "row",
    alignItems: "center",

    backgroundColor:
      SEARCH_BACKGROUND,

    borderRadius: 14,

    borderWidth: 1,

    borderColor:
      Theme.colors.border,

    paddingLeft: 13,
    paddingRight: 7,
  },

  input: {
    flex: 1,

    minWidth: 0,

    marginLeft: 9,

    backgroundColor:
      "transparent",

    color:
      Theme.colors.text,

    fontSize: 13,
  },

  filterButton: {
    width: 30,
    height: 30,

    justifyContent: "center",
    alignItems: "center",

    borderRadius: 10,
  },

  filterButtonPressed: {
    backgroundColor:
      Theme.colors.catback,
  },
});