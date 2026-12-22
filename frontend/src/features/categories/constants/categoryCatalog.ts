import {
  ImageSourcePropType,
} from "react-native";

/*
 * =====================================================
 * AUDIENCIAS
 * =====================================================
 */

export type AudienceKey =
  | "hombre"
  | "mujer"
  | "ninos";

export interface AudienceOption {
  key: AudienceKey;

  label: string;

  subtitle: string;

  image: ImageSourcePropType;
}

/*
 * =====================================================
 * AUDIENCIAS PRINCIPALES
 * =====================================================
 */

export const audiences: AudienceOption[] = [
  {
    key:
      "hombre",

    label:
      "Hombre",

    subtitle:
      "Moda, calzado y accesorios",

    image: require(
      "../../../../assets/images/Extras/CatHombre.png"
    ),
  },

  {
    key:
      "mujer",

    label:
      "Mujer",

    subtitle:
      "Moda, belleza y accesorios",

    image: require(
      "../../../../assets/images/Extras/CatMujer.png"
    ),
  },

  {
    key:
      "ninos",

    label:
      "Niños",

    subtitle:
      "Moda y accesorios infantiles",

    image: require(
      "../../../../assets/images/Extras/CatNinos.png"
    ),
  },
];

/*
 * =====================================================
 * CATEGORÍAS
 * =====================================================
 */

export interface CategoryItem {
  key: string;

  label: string;
}

export interface CategoryGroup {
  title: string;

  categories: CategoryItem[];
}

/*
 * =====================================================
 * HOMBRE
 * =====================================================
 */

export const maleCategoryGroups: CategoryGroup[] = [
  /*
   * ===================================================
   * ROPA
   * ===================================================
   */

  {
    title:
      "Ropa",

    categories: [
      {
        key:
          "ofertas",

        label:
          "Ofertas",
      },

      {
        key:
          "poleras",

        label:
          "Poleras",
      },

      {
        key:
          "camisas",

        label:
          "Camisas",
      },

      {
        key:
          "polos",

        label:
          "Polos",
      },

      {
        key:
          "pantalones",

        label:
          "Pantalones",
      },

      {
        key:
          "shorts",

        label:
          "Shorts",
      },

      {
        key:
          "chamarras",

        label:
          "Chamarras",
      },

      {
        key:
          "hoodies",

        label:
          "Hoodies",
      },

      {
        key:
          "blazers",

        label:
          "Blazers",
      },

      {
        key:
          "conjuntos",

        label:
          "Conjuntos",
      },

      {
        key:
          "trajes",

        label:
          "Trajes",
      },

      {
        key:
          "chalecos",

        label:
          "Chalecos",
      },

      {
        key:
          "ropa_interior",

        label:
          "Ropa interior",
      },

      {
        key:
          "ropa_deportiva",

        label:
          "Ropa deportiva",
      },

      {
        key:
          "trajes_bano",

        label:
          "Trajes de baño",
      },
    ],
  },

  /*
   * ===================================================
   * CALZADOS
   * ===================================================
   */

  {
    title:
      "Calzados",

    categories: [
      {
        key:
          "zapatos",

        label:
          "Zapatos",
      },

      {
        key:
          "tenis",

        label:
          "Tenis",
      },

      {
        key:
          "zapatillas",

        label:
          "Zapatillas",
      },

      {
        key:
          "mocasines",

        label:
          "Mocasines",
      },

      {
        key:
          "botines",

        label:
          "Botines",
      },

      {
        key:
          "crocs",

        label:
          "Crocs",
      },
    ],
  },

  /*
   * ===================================================
   * ACCESORIOS
   * ===================================================
   */

  {
    title:
      "Accesorios",

    categories: [
      {
        key:
          "relojes",

        label:
          "Relojes",
      },

      {
        key:
          "gafas",

        label:
          "Gafas",
      },

      {
        key:
          "gorras",

        label:
          "Gorras",
      },

      {
        key:
          "cinturones",

        label:
          "Cinturones",
      },

      {
        key:
          "billeteras",

        label:
          "Billeteras",
      },

      {
        key:
          "perfumes",

        label:
          "Perfumes",
      },

      {
        key:
          "anillos",

        label:
          "Anillos",
      },

      {
        key:
          "cadenas",

        label:
          "Cadenas",
      },

      {
        key:
          "aros",

        label:
          "Aros",
      },

      {
        key:
          "manillas",

        label:
          "Manillas",
      },

      {
        key:
          "mochilas",

        label:
          "Mochilas",
      },

      {
        key:
          "bolsos",

        label:
          "Bolsos",
      },
    ],
  },
];

/*
 * =====================================================
 * NIÑOS
 * =====================================================
 */

export const ninosCategoryGroups: CategoryGroup[] = [
  /*
   * ===================================================
   * ROPA
   * ===================================================
   */

  {
    title:
      "Ropa",

    categories: [
      {
        key:
          "ofertas",

        label:
          "Ofertas",
      },

      {
        key:
          "poleras",

        label:
          "Poleras",
      },

      {
        key:
          "camisas",

        label:
          "Camisas",
      },

      {
        key:
          "polos",

        label:
          "Polos",
      },

      {
        key:
          "bodies",

        label:
          "Bodies",
      },

      {
        key:
          "pantalones",

        label:
          "Pantalones",
      },

      {
        key:
          "shorts",

        label:
          "Shorts",
      },

      {
        key:
          "faldas",

        label:
          "Faldas",
      },

      {
        key:
          "vestidos",

        label:
          "Vestidos",
      },

      {
        key:
          "conjuntos",

        label:
          "Conjuntos",
      },

      {
        key:
          "chamarras",

        label:
          "Chamarras",
      },

      {
        key:
          "hoodies",

        label:
          "Hoodies",
      },

      {
        key:
          "chalecos",

        label:
          "Chalecos",
      },

      {
        key:
          "pijamas",

        label:
          "Pijamas",
      },

      {
        key:
          "ropa_interior",

        label:
          "Ropa interior",
      },

      {
        key:
          "ropa_deportiva",

        label:
          "Ropa deportiva",
      },

      {
        key:
          "trajes_bano",

        label:
          "Trajes de baño",
      },
    ],
  },

  /*
   * ===================================================
   * CALZADOS
   * ===================================================
   */

  {
    title:
      "Calzados",

    categories: [
      {
        key:
          "zapatos",

        label:
          "Zapatos",
      },

      {
        key:
          "tenis",

        label:
          "Tenis",
      },

      {
        key:
          "zapatillas",

        label:
          "Zapatillas",
      },

      {
        key:
          "sandalias",

        label:
          "Sandalias",
      },

      {
        key:
          "botines",

        label:
          "Botines",
      },

      {
        key:
          "crocs",

        label:
          "Crocs",
      },
    ],
  },

  /*
   * ===================================================
   * ACCESORIOS
   * ===================================================
   */

  {
    title:
      "Accesorios",

    categories: [
      {
        key:
          "gorras",

        label:
          "Gorras",
      },

      {
        key:
          "gafas",

        label:
          "Gafas",
      },

      {
        key:
          "mochilas",

        label:
          "Mochilas",
      },

      {
        key:
          "cinturones",

        label:
          "Cinturones",
      },

      {
        key:
          "relojes",

        label:
          "Relojes",
      },

      {
        key:
          "perfumes",

        label:
          "Perfumes",
      },

      {
        key:
          "bolsos",

        label:
          "Bolsos",
      },

      {
        key:
          "cadenas",

        label:
          "Cadenas",
      },

      {
        key:
          "manillas",

        label:
          "Manillas",
      },

      {
        key:
          "aros",

        label:
          "Aros",
      },

      {
        key:
          "anillos",

        label:
          "Anillos",
      },
    ],
  },
];

/*
 * =====================================================
 * CATÁLOGO POR AUDIENCIA
 * =====================================================
 */

export const categoryCatalog: Partial<
  Record<
    AudienceKey,
    CategoryGroup[]
  >
> = {
  hombre:
    maleCategoryGroups,

  ninos:
    ninosCategoryGroups,
};