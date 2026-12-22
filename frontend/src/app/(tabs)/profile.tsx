import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  type Href,
} from "expo-router";

import { Screen } from "@/components/Screen";

import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileCard } from "@/features/profile/components/ProfileCard";
import { MenuSection } from "@/features/profile/components/MenuSection";
import { DangerSection } from "@/features/profile/components/DangerSection";
import { LogoutButton } from "@/features/profile/components/LogoutButton";

import { useAuth } from "@/store/AuthContext";

export default function ProfileScreen() {
  const {
    user,
    logout,
    eliminarCuenta,
  } = useAuth();

  /*
   * =====================================================
   * EDITAR PERFIL
   * =====================================================
   */

  function handleEditProfile() {
    router.push(
      "/editar-perfil" as Href
    );
  }

  /*
   * =====================================================
   * CERRAR SESIÓN
   * =====================================================
   */

  async function handleLogout() {
    await logout();

    router.replace(
      "/(auth)/login"
    );
  }

  /*
   * =====================================================
   * ELIMINAR CUENTA
   * =====================================================
   *
   * DangerSection solicita la contraseña
   * y muestra la confirmación.
   *
   * Solo navegamos al login cuando
   * la eliminación se completa.
   *
   * Si falla, el error vuelve a
   * DangerSection para mostrarse
   * dentro del modal.
   * =====================================================
   */

  async function handleDeleteAccount(
    passwordActual: string
  ): Promise<void> {
    await eliminarCuenta(
      passwordActual
    );

    router.replace(
      "/(auth)/login"
    );
  }

  /*
   * =====================================================
   * PANTALLA
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* HEADER */}

        <View style={styles.headerWrapper}>
          <ProfileHeader />
        </View>

        {/* PERFIL */}

        <ProfileCard
          user={user}
          onEdit={handleEditProfile}
        />

        {/* CUENTA */}

        <MenuSection />

        {/* ADMINISTRAR CUENTA */}

        <DangerSection
          onDeleteAccount={
            handleDeleteAccount
          }
        />

        {/* CERRAR SESIÓN */}

        <LogoutButton
          onPress={handleLogout}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    marginHorizontal: -10,
  },

  container: {
    marginTop: 0,

    paddingBottom: 40,
  },

  headerWrapper: {
    marginHorizontal: 10,
  },
});