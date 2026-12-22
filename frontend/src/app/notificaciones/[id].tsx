
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { router } from "expo-router";

import { Screen } from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";
import { api } from "@/services/api";

import { NotificacionesHeader } from "@/features/notificaciones/components/NotificacionesHeader";

import {
  NotificacionesTabs,
  NotificationCategory,
} from "@/features/notificaciones/components/NotificacionesTabs";

import {
  Notificacion,
  NotificacionCard,
} from "@/features/notificaciones/components/NotificacionCard";

const BACKGROUND_COLOR = "#FFFFFF";

interface NotificacionApi {
  id: string;
  tipo: "pedido" | "oferta" | "sistema";
  titulo: string;
  descripcion: string;
  leida: boolean;
  created_at: string | Date;
}

interface NotificacionesResponse {
  success: boolean;
  notificaciones: NotificacionApi[];
  message?: string;
}

const tiempoTranscurrido = (
  fecha: string | Date
): string => {
  const timestamp = new Date(fecha).getTime();

  if (Number.isNaN(timestamp)) {
    return "Reciente";
  }

  const diferencia = Math.max(
    0,
    Date.now() - timestamp
  );

  const minutos = Math.floor(
    diferencia / 60000
  );

  if (minutos < 1) {
    return "Ahora";
  }

  if (minutos < 60) {
    return `Hace ${minutos} min`;
  }

  const horas = Math.floor(minutos / 60);

  if (horas < 24) {
    return `Hace ${horas} h`;
  }

  const dias = Math.floor(horas / 24);

  if (dias < 7) {
    return dias === 1
      ? "Hace 1 día"
      : `Hace ${dias} días`;
  }

  const semanas = Math.floor(dias / 7);

  if (semanas < 5) {
    return semanas === 1
      ? "Hace 1 semana"
      : `Hace ${semanas} semanas`;
  }

  const meses = Math.floor(dias / 30);

  if (meses < 12) {
    return meses <= 1
      ? "Hace 1 mes"
      : `Hace ${meses} meses`;
  }

  const anios = Math.floor(dias / 365);

  return anios <= 1
    ? "Hace 1 año"
    : `Hace ${anios} años`;
};

export default function NotificacionesScreen() {
  const [activeCategory, setActiveCategory] =
    useState<NotificationCategory>("todos");

  const [notifications, setNotifications] =
    useState<Notificacion[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(
    null
  );
  const [updating, setUpdating] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response =
        await api.get<NotificacionesResponse>(
          "/notificaciones"
        );

      if (!response.success) {
        throw new Error(
          response.message ||
            "No se pudieron cargar las notificaciones."
        );
      }

      const mappedNotifications: Notificacion[] =
        response.notificaciones.map(
          (notification) => ({
            id: notification.id,
            tipo: notification.tipo,
            titulo: notification.titulo,
            descripcion: notification.descripcion,
            tiempo: tiempoTranscurrido(
              notification.created_at
            ),
            leida: notification.leida,
          })
        );

      setNotifications(mappedNotifications);
    } catch (err) {
      console.error(
        "Error cargando notificaciones:",
        err
      );

      setError(
        "No se pudieron cargar las notificaciones. Intenta nuevamente."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const filteredNotifications = useMemo(() => {
    if (activeCategory === "todos") {
      return notifications;
    }

    return notifications.filter((notification) => {
      if (activeCategory === "pedidos") {
        return notification.tipo === "pedido";
      }

      if (activeCategory === "ofertas") {
        return notification.tipo === "oferta";
      }

      return notification.tipo === "sistema";
    });
  }, [activeCategory, notifications]);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/(tabs)/profile");
  }

  async function handleNotificationPress(
    notification: Notificacion
  ) {
    if (notification.leida || updating) {
      return;
    }

    const previousNotifications = notifications;

    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? { ...item, leida: true }
          : item
      )
    );

    try {
      await api.patch(
        `/notificaciones/${notification.id}/leida`,
        {}
      );
    } catch (err) {
      console.error(
        "Error marcando notificación como leída:",
        err
      );

      setNotifications(previousNotifications);
      setError(
        "No se pudo actualizar la notificación. Intenta nuevamente."
      );
    }
  }

  async function handleMarkAllAsRead() {
    if (updating) {
      return;
    }

    const previousNotifications = notifications;

    setUpdating(true);
    setError(null);

    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        leida: true,
      }))
    );

    try {
      await api.patch("/notificaciones/leidas", {});
    } catch (err) {
      console.error(
        "Error marcando todas las notificaciones como leídas:",
        err
      );

      setNotifications(previousNotifications);
      setError(
        "No se pudieron actualizar las notificaciones. Intenta nuevamente."
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Screen style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <NotificacionesHeader onBack={handleBack} />

        <View style={styles.tabsWrapper}>
          <NotificacionesTabs
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />
        </View>

        <View style={styles.listHeader}>
          <AppText
            weight="bold"
            style={styles.listTitle}
          >
            {activeCategory === "todos"
              ? "Todas tus notificaciones"
              : activeCategory === "pedidos"
                ? "Tus pedidos"
                : activeCategory === "ofertas"
                  ? "Ofertas para ti"
                  : "Notificaciones del sistema"}
          </AppText>

          {notifications.some(
            (notification) => !notification.leida
          ) && !loading ? (
            <Pressable
              disabled={updating}
              onPress={handleMarkAllAsRead}
              style={({ pressed }) => [
                styles.markButton,
                pressed && styles.pressed,
              ]}
            >
              <AppText
                weight="bold"
                style={styles.markButtonText}
              >
                {updating
                  ? "Actualizando..."
                  : "Marcar todo leído"}
              </AppText>
            </Pressable>
          ) : null}
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <AppText style={styles.errorText}>
              {error}
            </AppText>

            <Pressable
              onPress={() => void loadNotifications()}
              style={styles.retryButton}
            >
              <AppText
                weight="bold"
                style={styles.markButtonText}
              >
                Reintentar
              </AppText>
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator
              size="large"
              color={Theme.colors.primary}
            />
            <AppText style={styles.emptyDescription}>
              Cargando notificaciones...
            </AppText>
          </View>
        ) : (
          <>
            <View style={styles.list}>
              {filteredNotifications.map(
                (notification) => (
                  <NotificacionCard
                    key={notification.id}
                    notification={notification}
                    onPress={handleNotificationPress}
                  />
                )
              )}
            </View>

            {filteredNotifications.length === 0 ? (
              <View style={styles.emptyState}>
                <AppText
                  weight="bold"
                  style={styles.emptyTitle}
                >
                  No tienes notificaciones
                </AppText>

                <AppText
                  style={styles.emptyDescription}
                >
                  Cuando haya novedades, aparecerán aquí.
                </AppText>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BACKGROUND_COLOR,
  },

  scrollView: {
    flex: 1,
    width: "100%",
    backgroundColor: BACKGROUND_COLOR,
  },

  container: {
    flexGrow: 1,
    width: "100%",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 36,
    backgroundColor: BACKGROUND_COLOR,
  },

  tabsWrapper: {
    marginBottom: 14,
    backgroundColor: BACKGROUND_COLOR,
  },

  listHeader: {
    minHeight: 38,
    marginBottom: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: BACKGROUND_COLOR,
  },

  listTitle: {
    flex: 1,
    fontSize: 17,
    lineHeight: 23,
    color: "#151A3D",
  },

  markButton: {
    paddingVertical: 7,
    paddingHorizontal: 4,
    backgroundColor: BACKGROUND_COLOR,
  },

  markButtonText: {
    fontSize: 10,
    lineHeight: 15,
    color: Theme.colors.primary,
  },

  pressed: {
    opacity: 0.7,
  },

  list: {
    gap: 4,
    backgroundColor: BACKGROUND_COLOR,
  },

  loadingState: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BACKGROUND_COLOR,
  },

  errorContainer: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#FFF0F0",
  },

  errorText: {
    fontSize: 13,
    lineHeight: 19,
    color: "#A52828",
  },

  retryButton: {
    alignSelf: "flex-start",
    marginTop: 6,
    paddingVertical: 5,
  },

  emptyState: {
    minHeight: 180,
    marginTop: 20,
    backgroundColor: BACKGROUND_COLOR,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 17,
    lineHeight: 23,
    color: "#151A3D",
  },

  emptyDescription: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    color: "#7A8299",
  },
});
