# Auditoría funcional de catálogo, características y reseñas

**Fecha:** 13 de diciembre de 2026  
**Alcance:** lectura estática del backend, frontend y migraciones presentes en el repositorio. No se consultó PostgreSQL ni se ejecutaron pruebas o cambios.

> El contexto proporcionado indica que existen `producto_caracteristicas` y `producto_resenas`, ambas vacías. Tomo ese dato como información del usuario; no pude verificarlo contra la instancia. La comparación de esquema real queda pendiente.

## 1. Estado actual

El catálogo de productos tiene una ficha de detalle que integra sus características y un agregado de calificaciones desde reseñas de producto. Las características son pares libres de nombre/valor vinculados directamente al producto. No hay mantenimiento de características ni operaciones para crear, listar o moderar reseñas individuales.

El catálogo de comercios permite listar, filtrar por categoría y consultar un comercio por ID. Muestra `comercios.calificacion` como valor almacenado en la tabla principal. No se encontró una tabla ni flujo de reseñas de comercios, ni conteo de opiniones.

La base declarada por los scripts de migración contempla reseñas de productos y características, pero no reseñas de comercios. Solo la primera migración define esas tablas. La existencia actual se da por contexto del usuario y el detalle de sus columnas/constraints depende del script; su estado real no se consultó.

## 2. Funcionalidades implementadas

### Productos

- `GET /api/productos` lista y filtra productos. El servicio incluye filtros de búsqueda, categoría, comercio, rango de precio, ofertas y orden.
- `GET /api/productos/:id` devuelve el detalle. `findProductoById` en `backend/src/models/producto.model.ts` consulta `producto_resenas` con un `LEFT JOIN LATERAL` para producir `calificacion_promedio` (AVG redondeado a un decimal) y `cantidad_resenas`; consulta `producto_caracteristicas` y devuelve un JSON ordenado por `orden`, `created_at` e `id`.
- El detalle se consume desde `frontend/src/app/producto/[id].tsx` a través de `productoService.getProductoById()` y el cliente común `api`.
- La pantalla muestra estrella, promedio y cantidad, o “Sin calificaciones”. También renderiza la lista de características. Con cero reseñas, el estado sin calificación es compatible con el agregado SQL; con cero características, la lista puede quedar vacía.
- La migración `202611060001_product_details_inventory_reviews_features.sql` declara `producto_resenas` con UUID, FK a producto y usuario, puntuación `SMALLINT` con CHECK de 1–5, comentario y fecha. Incluye UNIQUE `(producto_id, usuario_id)`. Declara `producto_caracteristicas` con FK de producto, nombre, valor, orden y fecha; no declara restricción de unicidad para las características.

### Comercios

- `GET /api/comercios`, `GET /api/comercios?categoria=...` y `GET /api/comercios/:id` leen catálogo de comercios en `backend/src/models/comercio.model.ts`.
- Los modelos esperan `comercios.calificacion` y lo devuelven como número nullable. No devuelven cantidad de reseñas ni consultan otra tabla para calcularla.
- La pantalla de comercio usa `ComercioStats` y muestra una estrella/valor cuando hay `calificacion`. Listas/exploración usan componentes con presentación similar.

## 3. Funcionalidades incompletas o ausentes

| Función | Estado hallado |
|---|---|
| Crear/editar/eliminar características | No se encontraron operaciones de backend ni formulario en frontend. |
| Consultar características | Implementado únicamente como parte del detalle del producto; no existe endpoint independiente. |
| Crear/listar reseñas de producto | No hay endpoint de reseñas. El detalle entrega solo promedio y cantidad, no opiniones, autor ni fecha. |
| Editar/moderar reseñas | No hay campos de moderación en la migración ni operaciones/rutas para moderar. |
| Evitar reseña duplicada | La migración de producto incluye UNIQUE `(producto_id, usuario_id)`. No se verificó en PostgreSQL. |
| Verificar compra antes de reseñar | No hay implementación. |
| Reseñas de comercio | No hay `comercio_resenas`, ni consultas, rutas, servicios o UI. |
| Promedio de comercio | Se lee de `comercios.calificacion`, aparentemente persistido/administrado por fuera de este flujo. No se vio cálculo desde reseñas. |
| Formulario de reseña / componente de reseña | No se encontró en `frontend/src`. |
| Definición de atributos por categoría | No hay catálogo de atributos esperados por categoría; el modelo solo almacena nombres libres asociados a un producto. |

## 4. Compatibilidad y problemas encontrados

### Alto — La calificación de comercio no está respaldada por un flujo de reseñas

`comercio.model.ts` lee `c.calificacion`; el backend no consulta reseñas de comercio y no devuelve un conteo. El número puede ser una calificación manual o quedar desactualizado. No se puede auditar su procedencia desde el código revisado.

### Alto — Reseñas de producto solo producen agregados

El promedio y el conteo se calculan, pero no hay endpoint para consultar registros, ni para crearlos. El frontend presenta el agregado sin poder mostrar el contenido de las opiniones.

### Medio — Las características aceptan duplicados semánticos

La migración no define UNIQUE por producto/nombre. Se podrían guardar, por ejemplo, dos claves `Color` para un producto. La ordenación solo determina presentación y no evita duplicidad.

### Medio — Características no son realmente guiadas por categoría

Los valores admiten nombres libres; no existe esquema que relacione categoría con atributos esperados, tipo, obligatoriedad, opciones o validación. Eso facilita variaciones como `RAM`, `ram` y `Memoria RAM` y reduce la calidad del filtrado.

### Medio — No hay moderación

La tabla de reseñas de producto no incluye estado de moderación, visibilidad, fecha de moderación ni actor moderador. La consulta agrega todas las filas; si se añadiera moderación sin filtrar por estado, reseñas pendientes/rechazadas afectarían el promedio.

### Medio — El detalle de producto mapea cualquier error a 404

`backend/src/routes/producto.routes.ts` devuelve 404 para cualquier excepción de `getProductoById`, incluidas fallas de consulta o falta de tablas/columnas. Esto puede disfrazar una incompatibilidad del esquema como “producto no encontrado” y dificulta diagnosticar fallos de reseñas/características.

### Medio — La elegibilidad de reseñas no se aplica

El esquema de la migración solo acredita una FK a usuario/producto y unicidad por pareja. No prueba compra, entrega ni que el pedido esté en un estado elegible. Aun si se decide “compra verificada”, backend y base deben imponerlo.

### Pendiente — Estado real de PostgreSQL

No se confirmó esquema, restricciones instaladas ni si las dos tablas están vacías. El análisis toma existencia y cero filas como datos aportados por el usuario, no como hallazgo obtenido de consulta.

## 5. Arquitectura funcional recomendada

### Características dinámicas

Para la etapa actual, se puede conservar `producto_caracteristicas` como pares clave/valor y tratar cada producto como una lista ordenada. Para hacerlas consistentes por categoría, agregar un catálogo de definición `categoria_caracteristicas` (categoría, clave normalizada, etiqueta, tipo de dato, obligatoriedad, opciones y orden) y relacionar/validar cada valor contra la definición. Esto separa “qué atributos permite una categoría” de “qué valores tiene este producto”.

Si solo se requiere mostrar unas pocas etiquetas sin filtrado ni validación, la tabla existente es suficiente con validación de duplicados por producto y nombres normalizados. JSONB sería más flexible inicialmente, pero pierde FK por atributo y dificulta reglas/analítica; no es la opción preferida si se anticipa filtrado por talla, RAM, almacenamiento, etc.

### Reseñas

Mantener reseñas de producto independientes y crear `comercio_resenas` con una forma paralela: `id`, entidad, `usuario_id`, `puntuacion`, `comentario`, `estado`, `created_at`, `updated_at`, `moderado_at` y `moderado_por` opcional. Conviene enumerar los estados (`pendiente`, `publicada`, `rechazada`, eventualmente `oculta`) con CHECK o tipo controlado. Definir si reseñas se publican inmediatamente o esperan moderación.

Usar índices únicos `(producto_id, usuario_id)` y `(comercio_id, usuario_id)` para una reseña por usuario y entidad. Si el negocio permite editar una reseña, conservar la misma fila; si permite nuevas reseñas por compra, la clave única debe basarse en `pedido_detalles`/pedido en vez de usuario-entidad.

Las FK deben impedir entidades y usuarios inexistentes. Elegir explícitamente `ON DELETE` según retención/auditoría; en general, desactivar productos/comercios o anonimizar usuarios conserva la historia mejor que borrar reseñas en cascada.

## 6. Reglas de negocio recomendadas

- **Duplicados de reseña:** UNIQUE por `(entidad_id, usuario_id)` si se permite una opinión por entidad. Validar además que el usuario pueda modificar solo su propia reseña y que moderadores tengan permiso separado.
- **Alcance de unicidad:** el UNIQUE existente en la migración de producto impide que un mismo usuario publique una segunda reseña del mismo producto, aunque haya realizado otra compra. Si se elige reseñar por pedido, se debe cambiar la clave única a la referencia de compra y establecer cómo se calculan opiniones múltiples.
- **Compra verificada:** si se exige, validar en backend que exista pedido del usuario con detalle del producto y un estado final definido (idealmente entregado). Para comercio, validar que exista pedido entregado con algún artículo de ese comercio. Repetir la protección dentro de una transacción; definir si cada pedido permite reseña adicional o solo cuenta como evidencia.
- **Características duplicadas:** normalizar clave (`trim`, mayúsculas/minúsculas con locale definido) y proteger unicidad por producto; si se adopta catálogo por categoría, guardar `categoria_caracteristica_id` y hacerlo único por producto. No usar solo una validación en UI.
- **Puntuación:** CHECK `1 <= puntuacion AND puntuacion <= 5` en base más validación HTTP. No aceptar el promedio enviado por cliente.
- **Moderación:** promediar únicamente las reseñas publicadas. Evitar mostrar comentario/autor de reseñas pendientes o rechazadas.
- **Entidades inexistentes:** FK de base y respuesta de API 404 para producto/comercio no encontrado o no disponible. No confiar en que la pantalla haya cargado previamente el objeto.
- **Promedio:** con el volumen inicial, calcular dinámicamente con `AVG` y `COUNT` filtrando `estado = 'publicada'`; es simple y evita desincronización. Agregar índices por entidad/estado y vigilar coste. Si el volumen lo justifica, materializar en vista agregada o contador transaccional con reconciliación; no mantener un valor manual sin fuente verificable.

## 7. Cambios necesarios en PostgreSQL (propuesta)

1. Confirmar en la instancia real columnas, constraints e índices de las tablas actuales.
2. Ampliar `producto_resenas` con estado y campos temporales/de auditoría de moderación. Añadir CHECK de estados e índice que soporte agregados públicos por `(producto_id, estado)`.
3. Crear `comercio_resenas` con columnas y restricciones análogas, FK a `comercios` y `users`, CHECK de puntuación y UNIQUE por comercio/usuario.
4. Definir la política de claves foráneas y borrado para producto, comercio, usuario y moderador.
5. Para atributos guiados: crear `categoria_caracteristicas` con FK a `categorias`, `clave` normalizada UNIQUE por categoría, etiqueta, tipo, requerido, opciones y orden; extender valores de producto para apuntar a esa definición y asegurar unicidad por producto/atributo. Si se conserva el modelo libre, añadir índice único por expresión normalizada `(producto_id, lower(btrim(nombre)))` en lugar de unicidad textual simple.
6. Retirar o deprecar `comercios.calificacion` solo después de que el nuevo agregado esté conectado y se decida cómo migrar la calificación existente. La auditoría no vio el origen de ese campo.

## 8. Cambios necesarios en backend (propuesta)

- Crear modelos/repositorios de reseña de producto y comercio con consultas parametrizadas.
- Incorporar servicios de creación, listado paginado, edición del autor y moderación. Validar identidad, puntuación, límites de longitud de comentario, estado elegible de pedido y autorización.
- Añadir rutas, por ejemplo `GET/POST /api/productos/:id/resenas`, `PATCH /api/productos/:id/resenas/:resenaId`, y rutas equivalentes bajo `/api/comercios/:id/resenas`; proteger escritura con middleware de autenticación. Definir endpoint de moderación solo para rol autorizado.
- Cambiar consultas de detalle/listado para devolver promedio, cantidad y, si se requiere, resumen de estrellas por número, siempre filtrando reseñas publicadas.
- Añadir `GET/POST/PATCH/DELETE /api/productos/:id/caracteristicas` o una operación de reemplazo ordenada, restringida a quien administra el producto. Si el catálogo de productos es público y la administración vive fuera de la app, documentar e implementar la interfaz administrativa correspondiente.
- Definir validaciones de entradas con límites, normalización, ids válidos, permisos y transacciones donde compra verificada y creación deban ser atómicas.
- Sustituir la calificación manual del comercio por agregado de reseñas o establecer un periodo de transición documentado.

## 9. Cambios necesarios en frontend (propuesta)

- Mantener el agregado visible en detalle, incluyendo estado sin reseñas.
- Añadir lista paginada de reseñas con puntuación, fecha, comentario, identidad pública controlada y marca de compra verificada cuando proceda.
- Añadir selector de 1–5 estrellas y formulario de comentario; mostrar si se puede reseñar según autenticación y elegibilidad de compra. Permitir editar la reseña propia si esa es la política.
- Replicar lista/resumen/formulario para comercio cuando exista el endpoint.
- Incorporar controles de edición de atributos en una interfaz de gestión de productos, con campos definidos por categoría, orden, validación y estados vacíos. La app actual no ofrece flujo de gestión visible en el código revisado.
- Actualizar contratos TypeScript del frontend y centralizar llamadas en servicios existentes usando `api`; mapear respuestas y errores del nuevo API sin llamadas HTTP directas en componentes.

## 10. Propuesta de migraciones (no ejecutada)

Propuesta para revisión una vez decididas compra verificada, moderación, borrado y número de reseñas permitidas:

1. **Migración 0003 — moderación de reseñas de producto.** Agregar estado con valor inicial apropiado, datos de moderación y CHECK; asignar estado a filas existentes. Crear índice de consulta del agregado público. No asumir que “vacías” implica que agregar columna sea inocuo sin comprobar la base.
2. **Migración 0004 — reseñas de comercio.** Crear `comercio_resenas`, sus FK, CHECK de puntuación, UNIQUE y los índices por estado/entidad. Si se acuerda compra verificada, no basta con un CHECK: backend verifica compra; considerar almacenar referencia a pedido para una reseña por compra.
3. **Migración 0005 — catálogo de atributos por categoría.** Crear `categoria_caracteristicas`; poblar definiciones aprobadas para categorías reales; vincular valores de productos; validar/consolidar nombres existentes antes de imponer unicidad. La lista de ejemplos de café/tecnología requiere categorías y reglas aprobadas, ya que las categorías documentadas hoy son moda y no se pueden inferir atributos productivos.
4. **Migración 0006 — retiro de calificación manual (opcional).** Solo cuando frontend y backend consuman agregados de reseñas, acordar tratamiento del `comercios.calificacion`, comparar valores existentes y hacerlo en una migración separada.

Todas las migraciones deben tener reversas seguras, constraints e índices coherentes, y compararse con el esquema real antes de ejecutarse. Esta propuesta no implementa ni ejecuta cambios.

## Referencias revisadas

- Backend: `backend/src/models/producto.model.ts`, `backend/src/services/producto.service.ts`, `backend/src/routes/producto.routes.ts`.
- Backend: `backend/src/models/comercio.model.ts`, `backend/src/services/comercio.service.ts`, `backend/src/routes/comercio.routes.ts`, montadas como `/api/productos` y `/api/comercios`.
- Frontend: `frontend/src/app/producto/[id].tsx`, `frontend/src/app/comercio/[id].tsx`, `frontend/src/features/home/services/producto.services.ts`, `frontend/src/features/home/services/comercio.services.ts`, `frontend/src/features/comercios/components/ComercioStats.tsx`.
- Esquema esperado por repositorio: `backend/migrations/202611060001_product_details_inventory_reviews_features.sql`.

