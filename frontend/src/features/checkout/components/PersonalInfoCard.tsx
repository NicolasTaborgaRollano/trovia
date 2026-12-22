import {
  StyleSheet,
  View,
} from "react-native";

import {
  Mail,
  User,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface PersonalInfoCardProps {
  name: string;
  email: string;
}

export function PersonalInfoCard({
  name,
  email,
}: PersonalInfoCardProps) {
  return (
    <View style={styles.container}>
      {/*
       * =================================================
       * HEADER
       * =================================================
       */}

      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <User
            size={22}
            color={Theme.colors.primary}
            strokeWidth={2}
          />
        </View>

        <View style={styles.headerText}>
          <AppText
            weight="bold"
            style={styles.title}
          >
            Información personal
          </AppText>

          <AppText
            style={styles.description}
          >
            Usaremos estos datos para tu pedido.
          </AppText>
        </View>
      </View>

      {/*
       * =================================================
       * NOMBRE
       * =================================================
       */}

      <AppText style={styles.label}>
        Nombre
      </AppText>

      <View style={styles.field}>
        <View style={styles.fieldIcon}>
          <User
            size={19}
            color="#686A83"
            strokeWidth={1.8}
          />
        </View>

        <AppText
          numberOfLines={1}
          style={styles.value}
        >
          {name || "—"}
        </AppText>
      </View>

      {/*
       * =================================================
       * CORREO
       * =================================================
       */}

      <AppText
        style={[
          styles.label,
          styles.emailLabel,
        ]}
      >
        Correo electrónico
      </AppText>

      <View style={styles.field}>
        <View style={styles.fieldIcon}>
          <Mail
            size={19}
            color={Theme.colors.primary}
            strokeWidth={1.8}
          />
        </View>

        <AppText
          numberOfLines={1}
          style={styles.value}
        >
          {email || "—"}
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 18,

      borderWidth: 1,
      borderColor: "#E9E6F0",

      borderRadius: 20,

      backgroundColor:
        Theme.colors.white,

      marginBottom: 14,
    },

    /*
     * ===================================================
     * HEADER
     * ===================================================
     */

    header: {
      flexDirection: "row",

      alignItems: "center",

      marginBottom: 16,
    },

    headerIcon: {
      width: 48,
      height: 48,

      borderRadius: 15,

      marginRight: 12,

      backgroundColor:
        Theme.colors.catback,

      alignItems: "center",
      justifyContent: "center",
    },

    headerText: {
      flex: 1,
      minWidth: 0,
    },

    title: {
      fontSize: 18,
      lineHeight: 23,

      color:
        Theme.colors.text,
    },

    description: {
      marginTop: 3,

      fontSize: 12,
      lineHeight: 17,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * CAMPOS
     * ===================================================
     */

    label: {
      marginBottom: 7,

      fontSize: 12,
      lineHeight: 16,

      color:
        Theme.colors.textSecondary,
    },

    emailLabel: {
      marginTop: 13,
    },

    field: {
      width: "100%",

      minHeight: 52,

      paddingHorizontal: 11,

      borderWidth: 1,
      borderColor: "#E7E4EC",

      borderRadius: 14,

      backgroundColor:
        Theme.colors.white,

      flexDirection: "row",
      alignItems: "center",
    },

    fieldIcon: {
      width: 38,
      height: 38,

      borderRadius: 11,

      marginRight: 11,

      backgroundColor:
        Theme.colors.catback,

      alignItems: "center",
      justifyContent: "center",
    },

    value: {
      flex: 1,
      minWidth: 0,

      fontSize: 14,
      lineHeight: 19,

      color:
        Theme.colors.text,
    },
  });