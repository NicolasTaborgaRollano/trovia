import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Camera,
  MapPin,
  Pencil,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

import type {
  AuthUser,
} from "@/auth/services/auth.service";

const PERFIL_BACKGROUND = require(
  "../../../../assets/images/Extras/Perfil.png"
);

interface ProfileCardProps {
  user: AuthUser | null;

  location?: string;

  image?: string;

  onEdit?: () => void;
}

export function ProfileCard({
  user,
  location = "Santa Cruz, Bolivia",
  image,
  onEdit,
}: ProfileCardProps) {
  const name =
    user?.name?.trim() || "Usuario";

  const email =
    user?.email ?? "";

  const initial =
    name.charAt(0).toUpperCase() || "U";

  return (
    <View style={styles.container}>
      {/* IMAGEN DE FONDO */}

      <Image
        source={PERFIL_BACKGROUND}
        resizeMode="cover"
        style={styles.backgroundImage}
      />

      {/* CONTENIDO */}

      <View style={styles.content}>
        {/* AVATAR */}

        <Pressable
          onPress={onEdit}
          disabled={!onEdit}
          accessibilityRole="button"
          accessibilityLabel="Editar foto de perfil"
          style={({ pressed }) => [
            styles.avatarWrapper,

            pressed &&
              styles.pressed,
          ]}
        >
          <View style={styles.avatarOuter}>
            <View style={styles.avatarContainer}>
              {image ? (
                <Image
                  source={{
                    uri: image,
                  }}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              ) : (
                <AppText
                  weight="bold"
                  style={styles.avatarText}
                >
                  {initial}
                </AppText>
              )}
            </View>
          </View>

          <View style={styles.cameraBadge}>
            <Camera
              size={14}
              color={Theme.colors.white}
              strokeWidth={2}
            />
          </View>
        </Pressable>

        {/* INFORMACIÓN */}

        <View style={styles.info}>
          <View style={styles.nameRow}>
            <AppText
              weight="bold"
              numberOfLines={1}
              style={styles.name}
            >
              {name}
            </AppText>

            <Pressable
              onPress={onEdit}
              disabled={!onEdit}
              accessibilityRole="button"
              accessibilityLabel="Editar perfil"
              style={({ pressed }) => [
                styles.editButton,

                pressed &&
                  styles.pressed,
              ]}
            >
              <Pencil
                size={14}
                color={Theme.colors.primary}
                strokeWidth={2}
              />

              <AppText
                weight="medium"
                style={styles.editText}
              >
                Editar perfil
              </AppText>
            </Pressable>
          </View>

          {!!email && (
            <AppText
              numberOfLines={1}
              style={styles.email}
            >
              {email}
            </AppText>
          )}

          {!!location && (
            <View style={styles.locationBadge}>
              <MapPin
                size={15}
                color={Theme.colors.primary}
                strokeWidth={2}
              />

              <AppText
                numberOfLines={1}
                weight="medium"
                style={styles.locationText}
              >
                {location}
              </AppText>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "auto",

    marginHorizontal: 10,

    marginBottom: 24,

    minHeight: 130,

    backgroundColor: Theme.colors.white,

    borderRadius: 20,

    borderWidth: 1,

    borderColor: "#EBE7F5",

    overflow: "hidden",

    position: "relative",
  },

  backgroundImage: {
    ...StyleSheet.absoluteFill,

    width: "100%",

    height: "100%",
  },

  content: {
    width: "100%",

    paddingHorizontal: 12,

    paddingVertical: 16,

    flexDirection: "row",

    alignItems: "center",

    gap: 12,
  },

  avatarWrapper: {
    width: 78,

    height: 78,

    position: "relative",
  },

  avatarOuter: {
    width: 78,

    height: 78,

    borderRadius: 39,

    borderWidth: 2,

    borderColor: "#E6E0FA",

    backgroundColor: Theme.colors.white,

    alignItems: "center",

    justifyContent: "center",
  },

  avatarContainer: {
    width: 70,

    height: 70,

    borderRadius: 35,

    backgroundColor: "#F1EEFF",

    alignItems: "center",

    justifyContent: "center",

    overflow: "hidden",
  },

  avatar: {
    width: "100%",

    height: "100%",
  },

  avatarText: {
    fontSize: 32,

    lineHeight: 40,

    color: Theme.colors.primary,
  },

  cameraBadge: {
    position: "absolute",

    right: -2,

    bottom: 0,

    width: 28,

    height: 28,

    borderRadius: 14,

    borderWidth: 3,

    borderColor: Theme.colors.white,

    backgroundColor: "#596BCB",

    alignItems: "center",

    justifyContent: "center",
  },

  info: {
    flex: 1,

    minWidth: 0,
  },

  nameRow: {
    width: "100%",

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    gap: 4,
  },

  name: {
    flex: 1,

    fontSize: 16,

    lineHeight: 23,

    color: Theme.colors.text,
  },

  email: {
    marginTop: 4,

    fontSize: 12,

    lineHeight: 17,

    color: Theme.colors.textSecondary,
  },

  editButton: {
    minHeight: 30,

    paddingHorizontal: 7,

    borderRadius: 15,

    backgroundColor: "#F2EDFF",

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 4,
  },

  editText: {
    fontSize: 10,

    lineHeight: 14,

    color: Theme.colors.primary,
  },

  locationBadge: {
    alignSelf: "flex-start",

    maxWidth: "100%",

    minHeight: 28,

    marginTop: 10,

    paddingHorizontal: 9,

    borderRadius: 15,

    backgroundColor: "#F1EEFF",

    flexDirection: "row",

    alignItems: "center",

    gap: 5,
  },

  locationText: {
    flexShrink: 1,

    fontSize: 11,

    lineHeight: 15,

    color: Theme.colors.primary,
  },

  pressed: {
    opacity: 0.7,
  },
});