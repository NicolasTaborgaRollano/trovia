import type { ImageSourcePropType } from "react-native";

/*
 * =====================================================
 * IMÁGENES DE CATEGORÍAS
 * =====================================================
 *
 * Estructura:
 *
 * assets/images/
 * ├── Hombres/
 * ├── Mujeres/
 * └── Ninos/
 *
 * Hombre:
 * - Categorías configuradas.
 *
 * Mujer:
 * - Categorías configuradas.
 *
 * Niños:
 * - Categorías configuradas.
 *
 * IMPORTANTE:
 * Las rutas require() deben coincidir exactamente
 * con los nombres de los archivos PNG.
 * =====================================================
 */

/*
 * =====================================================
 * HOMBRE
 * =====================================================
 */

const hombreCategoryImages: Record<
  string,
  ImageSourcePropType
> = {
  /*
   * ===================================================
   * ROPA
   * ===================================================
   */

  Ofertas: require(
    "../../../../assets/images/Hombres/Ofertas.png"
  ),

  Poleras: require(
    "../../../../assets/images/Hombres/Polera.png"
  ),

  Camisas: require(
    "../../../../assets/images/Hombres/Camisa.png"
  ),

  Polos: require(
    "../../../../assets/images/Hombres/Polo.png"
  ),

  Pantalones: require(
    "../../../../assets/images/Hombres/Pantalon.png"
  ),

  Shorts: require(
    "../../../../assets/images/Hombres/Short.png"
  ),

  Chamarras: require(
    "../../../../assets/images/Hombres/Chamarra.png"
  ),

  Hoodies: require(
    "../../../../assets/images/Hombres/Hoodie.png"
  ),

  Blazers: require(
    "../../../../assets/images/Hombres/Blazer.png"
  ),

  Conjuntos: require(
    "../../../../assets/images/Hombres/Conjunto.png"
  ),

  Trajes: require(
    "../../../../assets/images/Hombres/Traje.png"
  ),

  Chalecos: require(
    "../../../../assets/images/Hombres/Chaleco.png"
  ),

  "Ropa interior": require(
    "../../../../assets/images/Hombres/Ropa_Interior.png"
  ),

  "Ropa deportiva": require(
    "../../../../assets/images/Hombres/Ropa_Deportiva.png"
  ),

  "Trajes de baño": require(
    "../../../../assets/images/Hombres/Piscina.png"
  ),

  /*
   * ===================================================
   * CALZADOS
   * ===================================================
   */

  Zapatos: require(
    "../../../../assets/images/Hombres/Zapato.png"
  ),

  Tenis: require(
    "../../../../assets/images/Hombres/Tenis.png"
  ),

  Zapatillas: require(
    "../../../../assets/images/Hombres/Zapatilla.png"
  ),

  Mocasines: require(
    "../../../../assets/images/Hombres/Mocasin.png"
  ),

  Botines: require(
    "../../../../assets/images/Hombres/Botin.png"
  ),

  Crocs: require(
    "../../../../assets/images/Hombres/Croc.png"
  ),

  /*
   * ===================================================
   * ACCESORIOS
   * ===================================================
   */

  Relojes: require(
    "../../../../assets/images/Hombres/Reloj.png"
  ),

  Gafas: require(
    "../../../../assets/images/Hombres/Gafa.png"
  ),

  Gorras: require(
    "../../../../assets/images/Hombres/Gorra.png"
  ),

  Cinturones: require(
    "../../../../assets/images/Hombres/Cinturon.png"
  ),

  Billeteras: require(
    "../../../../assets/images/Hombres/Billetera.png"
  ),

  Perfumes: require(
    "../../../../assets/images/Hombres/Perfumes.png"
  ),

  Anillos: require(
    "../../../../assets/images/Hombres/Anillo.png"
  ),

  Cadenas: require(
    "../../../../assets/images/Hombres/Cadena.png"
  ),

  Aros: require(
    "../../../../assets/images/Hombres/Aro.png"
  ),

  Manillas: require(
    "../../../../assets/images/Hombres/Manilla.png"
  ),

  Mochilas: require(
    "../../../../assets/images/Hombres/Mochila.png"
  ),

  Bolsos: require(
    "../../../../assets/images/Hombres/Bolso.png"
  ),
};

/*
 * =====================================================
 * MUJER
 * =====================================================
 */

const mujerCategoryImages: Record<
  string,
  ImageSourcePropType
> = {
  /*
   * ===================================================
   * ROPA
   * ===================================================
   */

  Ofertas: require(
    "../../../../assets/images/Mujeres/Ofertas.png"
  ),

  Poleras: require(
    "../../../../assets/images/Mujeres/Polera.png"
  ),

  Camisas: require(
    "../../../../assets/images/Mujeres/Camisa.png"
  ),

  Blusas: require(
    "../../../../assets/images/Mujeres/Blusa.png"
  ),

  Vestidos: require(
    "../../../../assets/images/Mujeres/Vestido.png"
  ),

  Pantalones: require(
    "../../../../assets/images/Mujeres/Pantalon.png"
  ),

  Shorts: require(
    "../../../../assets/images/Mujeres/Short.png"
  ),

  Faldas: require(
    "../../../../assets/images/Mujeres/Falda.png"
  ),

  Chamarras: require(
    "../../../../assets/images/Mujeres/Chamarra.png"
  ),

  Hoodies: require(
    "../../../../assets/images/Mujeres/Hoodie.png"
  ),

  Blazers: require(
    "../../../../assets/images/Mujeres/Blazer.png"
  ),

  Conjuntos: require(
    "../../../../assets/images/Mujeres/Conjunto.png"
  ),

  "Ropa interior": require(
    "../../../../assets/images/Mujeres/Ropa_Interior.png"
  ),

  "Ropa deportiva": require(
    "../../../../assets/images/Mujeres/Ropa_Deportiva.png"
  ),

  "Trajes de baño": require(
    "../../../../assets/images/Mujeres/Piscina.png"
  ),

  /*
   * ===================================================
   * CALZADOS
   * ===================================================
   */

  Zapatos: require(
    "../../../../assets/images/Mujeres/Zapatos.png"
  ),

  Tenis: require(
    "../../../../assets/images/Mujeres/Tenis.png"
  ),

  Sandalias: require(
    "../../../../assets/images/Mujeres/Sandalia.png"
  ),

  Botas: require(
    "../../../../assets/images/Mujeres/Bota.png"
  ),

  Tacos: require(
    "../../../../assets/images/Mujeres/Taco.png"
  ),

  Crocs: require(
    "../../../../assets/images/Mujeres/Croc.png"
  ),

  /*
   * ===================================================
   * ACCESORIOS
   * ===================================================
   */

  Relojes: require(
    "../../../../assets/images/Mujeres/Reloj.png"
  ),

  Gafas: require(
    "../../../../assets/images/Mujeres/Gafas.png"
  ),

  Gorras: require(
    "../../../../assets/images/Mujeres/Gorra.png"
  ),

  Cinturones: require(
    "../../../../assets/images/Mujeres/Cinturon.png"
  ),

  Billeteras: require(
    "../../../../assets/images/Mujeres/Billetera.png"
  ),

  Cadenas: require(
    "../../../../assets/images/Mujeres/Cadena.png"
  ),

  Manillas: require(
    "../../../../assets/images/Mujeres/Manilla.png"
  ),

  Aros: require(
    "../../../../assets/images/Mujeres/Aro.png"
  ),

  Anillos: require(
    "../../../../assets/images/Mujeres/Anillo.png"
  ),

  Perfumes: require(
    "../../../../assets/images/Mujeres/Perfume.png"
  ),

  Maquillaje: require(
    "../../../../assets/images/Mujeres/Maquillaje.png"
  ),

  "Cuidado personal": require(
    "../../../../assets/images/Mujeres/Cuidado_Personal.png"
  ),

  Carteras: require(
    "../../../../assets/images/Mujeres/Cartera.png"
  ),

  Mochilas: require(
    "../../../../assets/images/Mujeres/Mochila.png"
  ),
};

/*
 * =====================================================
 * NIÑOS
 * =====================================================
 */

const ninosCategoryImages: Record<
  string,
  ImageSourcePropType
> = {
  /*
   * ===================================================
   * ROPA
   * ===================================================
   */

  Ofertas: require(
    "../../../../assets/images/Ninos/Ofertas.png"
  ),

  Poleras: require(
    "../../../../assets/images/Ninos/Poleras.png"
  ),

  Polos: require(
    "../../../../assets/images/Ninos/Polos.png"
  ),

  Camisas: require(
    "../../../../assets/images/Ninos/Camisas.png"
  ),


  Bodies: require(
    "../../../../assets/images/Ninos/Bodies.png"
  ),

  Pantalones: require(
    "../../../../assets/images/Ninos/Pantalones.png"
  ),

  Shorts: require(
    "../../../../assets/images/Ninos/Shorts.png"
  ),

  Faldas: require(
    "../../../../assets/images/Ninos/Faldas.png"
  ),

  Vestidos: require(
    "../../../../assets/images/Ninos/Vestidos.png"
  ),

  Conjuntos: require(
    "../../../../assets/images/Ninos/Conjuntos.png"
  ),

  Chamarras: require(
    "../../../../assets/images/Ninos/Chamarras.png"
  ),

  Hoodies: require(
    "../../../../assets/images/Ninos/Hoodies.png"
  ),

  Chalecos: require(
    "../../../../assets/images/Ninos/Chalecos.png"
  ),

  Pijamas: require(
    "../../../../assets/images/Ninos/Pijamas.png"
  ),

  "Ropa interior": require(
    "../../../../assets/images/Ninos/Ropa_Interior.png"
  ),

  "Ropa deportiva": require(
    "../../../../assets/images/Ninos/Ropa_Deportiva.png"
  ),

  "Trajes de baño": require(
    "../../../../assets/images/Ninos/Piscina.png"
  ),

  /*
   * ===================================================
   * CALZADOS
   * ===================================================
   */

  Zapatos: require(
    "../../../../assets/images/Ninos/Zapatos.png"
  ),

  Tenis: require(
    "../../../../assets/images/Ninos/Tenis.png"
  ),

  Zapatillas: require(
    "../../../../assets/images/Ninos/Zapatillas.png"
  ),

  Sandalias: require(
    "../../../../assets/images/Ninos/Sandalias.png"
  ),

  Botines: require(
    "../../../../assets/images/Ninos/Botines.png"
  ),

  Crocs: require(
    "../../../../assets/images/Ninos/Crocs.png"
  ),

  /*
   * ===================================================
   * ACCESORIOS
   * ===================================================
   */

  Gorras: require(
    "../../../../assets/images/Ninos/Gorras.png"
  ),

  Gafas: require(
    "../../../../assets/images/Ninos/Gafas.png"
  ),

  Mochilas: require(
    "../../../../assets/images/Ninos/Mochilas.png"
  ),

  Cinturones: require(
    "../../../../assets/images/Ninos/Cinturones.png"
  ),

  Relojes: require(
    "../../../../assets/images/Ninos/Relojes.png"
  ),

  Perfumes: require(
    "../../../../assets/images/Ninos/Perfumes.png"
  ),

  Bolsos: require(
    "../../../../assets/images/Ninos/Bolsos.png"
  ),

  Cadenas: require(
    "../../../../assets/images/Ninos/Cadenas.png"
  ),

  Manillas: require(
    "../../../../assets/images/Ninos/Manillas.png"
  ),

  Aros: require(
    "../../../../assets/images/Ninos/Aros.png"
  ),

  Anillos: require(
    "../../../../assets/images/Ninos/Anillos.png"
  ),
};

/*
 * =====================================================
 * TODAS LAS AUDIENCIAS
 * =====================================================
 */

export const categoryImages = {
  hombre: hombreCategoryImages,
  mujer: mujerCategoryImages,
  ninos: ninosCategoryImages,
};

/*
 * =====================================================
 * NORMALIZAR TEXTO
 * =====================================================
 *
 * Ejemplos:
 *
 * "MUJER"             -> "mujer"
 * "Trajes de baño"    -> "trajes de bano"
 * "  Trajes de baño " -> "trajes de bano"
 *
 * También elimina caracteres invisibles que
 * pueden afectar una comparación exacta.
 * =====================================================
 */

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/*
 * =====================================================
 * NORMALIZAR NOMBRE DE CATEGORÍA
 * =====================================================
 *
 * PostgreSQL puede devolver:
 *
 * - Traje de baño
 * - Trajes de baño
 *
 * Ambas variantes deben utilizar la misma imagen.
 * =====================================================
 */

function normalizeCategoryName(
  categoria: string
): string {
  const normalized = normalizeText(categoria);

  switch (normalized) {
    case "traje de bano":
    case "trajes de bano":
    case "traje bano":
    case "trajes bano":
      return "trajes de bano";

    default:
      return normalized;
  }
}

/*
 * =====================================================
 * OBTENER IMAGEN
 * =====================================================
 *
 * Parámetros:
 *
 * audiencia:
 * - Hombre
 * - Mujer
 * - Niños
 *
 * categoria:
 * - Nombre recibido desde PostgreSQL.
 *
 * Retorno:
 * - Imagen si existe.
 * - null si no se encuentra.
 *
 * Esta función:
 * 1. Normaliza la audiencia.
 * 2. Busca el mapa de imágenes.
 * 3. Busca una coincidencia exacta.
 * 4. Busca una versión normalizada.
 * 5. Reconoce singular y plural de trajes de baño.
 * 6. Registra las categorías que no encuentra.
 * =====================================================
 */

export function getCategoryImage(
  audiencia: string,
  categoria: string
): ImageSourcePropType | null {
  /*
   * ===================================================
   * 1. NORMALIZAR AUDIENCIA
   * ===================================================
   */

  const audienceKey = normalizeText(audiencia);

  /*
   * ===================================================
   * 2. BUSCAR MAPA DE IMÁGENES
   * ===================================================
   */

  const audienceImages =
    categoryImages[
      audienceKey as keyof typeof categoryImages
    ];

  if (!audienceImages) {
    return null;
  }

  /*
   * ===================================================
   * 3. BÚSQUEDA EXACTA
   * ===================================================
   */

  const categoryName = categoria.trim();

  const exactImage = audienceImages[categoryName];

  if (exactImage) {
    return exactImage;
  }

  /*
   * ===================================================
   * 4. NORMALIZAR CATEGORÍA
   * ===================================================
   */

  const normalizedCategory =
    normalizeCategoryName(categoryName);

  /*
   * ===================================================
   * 5. BUSCAR COINCIDENCIA NORMALIZADA
   * ===================================================
   */

  const matchingKey = Object.keys(
    audienceImages
  ).find((key) => {
    return (
      normalizeCategoryName(key) ===
      normalizedCategory
    );
  });

  if (matchingKey) {
    return audienceImages[matchingKey];
  }

  /*
   * ===================================================
   * 6. AVISO PARA DEPURACIÓN
   * ===================================================
   */

  console.warn(
    "[categoryImages] Imagen no encontrada:",
    {
      audiencia,
      categoria,
      categoriaNormalizada: normalizedCategory,
    }
  );

  return null;
}