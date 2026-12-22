# Auditoría técnica de Trovia

**Fecha del análisis:** 2026-10-19

**Alcance:** código fuente actual del frontend y backend, configuración de paquetes, rutas, servicios, modelos/consultas SQL, estructura del repositorio y Git.
**Archivos creados por esta auditoría:** `AUDITORIA_TECNICA_TROVIA.md` y `CONTEXTO_PARA_CHATGPT.md`.

## Alcance y límites de evidencia

- El análisis se hizo sobre el *working tree* visible, que ya contiene numerosos cambios staged, unstaged y archivos sin seguimiento. No se asumió que el código coincidiera con `HEAD`; se preservaron esos cambios.
- No se abrió ningún archivo `.env`, no se consultó una base de datos, no se ejecutó SQL y no se inspeccionó el contenido de `backend/uploads/`.
- No se encontraron archivos `.sql`, migraciones ni sentencias `CREATE TABLE`/`ALTER TABLE` en el código y documentación revisados. Por ello, las columnas que siguen se deducen de interfaces y consultas y **no prueban** el esquema actualmente desplegado.
- Nicolás había informado anteriormente en este hilo que la tabla `pagos` ya se creó manualmente. El código actual espera sus columnas de pago descritas abajo; esa tabla y sus restricciones no están definidas en este repositorio.
- Los valores de variables de entorno no forman parte de esta auditoría. Solo se enumeran sus nombres hallados en código fuente.

## Resumen ejecutivo

Trovia es una aplicación de comercio de moda. El frontend es una app React Native multiplataforma con Expo, Expo Router y TypeScript; el backend es Express y TypeScript con acceso a PostgreSQL mediante `pg`. La API sigue una separación general de rutas, servicios y modelos, y el cliente frontend centraliza la mayoría del transporte HTTP en `frontend/src/services/api.ts`.

El recorrido principal de compra está implementado: catálogo de comercios/productos, favoritos, carrito persistido por usuario, selección de dirección, pago en efectivo contra entrega y creación transaccional de pedido, detalle, entrega y pago. Se muestran tarjeta y QR como opciones, pero no pueden procesar una compra. El coste de envío se presenta como cero y no hay gestión de inventario o variantes de producto.

La revisión estática encontró una falla TypeScript en el frontend, ninguna configuración de tests en los `package.json`, ningún ESLint instalado localmente, una clave JWT de desarrollo fija como fallback, y partes operativas que solo están modeladas o son de interfaz: actualización de tracking/repartidor, conciliación del pago, vinculación de tarjetas y procesamiento de alertas de búsqueda.

## 1. Estructura del repositorio

```text
.
├── AGENTS.md
├── .gitignore
├── backend/
│   ├── package.json / package-lock.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── config/       # PostgreSQL
│   │   ├── controllers/  # controlador de búsqueda visual
│   │   ├── middleware/   # JWT y carga de imágenes
│   │   ├── models/      # consultas y tipos asociados a datos
│   │   ├── routes/      # endpoints Express
│   │   ├── services/    # lógica de negocio e integraciones
│   │   └── server.ts    # configuración y montaje de rutas
│   └── uploads/          # datos de ejecución; no se inspeccionó
├── frontend/
│   ├── app.json / eas.json
│   ├── package.json / package-lock.json
│   ├── src/
│   │   ├── app/          # rutas Expo Router
│   │   ├── auth/         # UI, validación y servicio de auth
│   │   ├── components/   # UI compartida
│   │   ├── features/     # lógica y componentes por área
│   │   ├── services/     # cliente HTTP común
│   │   ├── store/        # AuthContext
│   │   ├── theme/        # tokens visuales
│   │   ├── types/        # tipos compartidos
│   │   └── utils/        # utilidades
│   └── assets/           # imágenes, iconos y otros recursos
└── docs/                 # estaba sin documentación de auditoría al inicio
```

`frontend/CLAUDE.md` delega a `AGENTS.md`. También existe `frontend/AGENTS.md`, que fija la versión de Expo a consultar antes de editar código. `frontend/README.md` sigue siendo, en gran parte, el README inicial genérico de Expo y no describe la arquitectura o funcionalidades reales de Trovia.

## 2. Tecnologías y configuración

| Área | Tecnologías identificadas |
|---|---|
| Frontend | React 19, React Native 0.86, Expo SDK 57, Expo Router 57, TypeScript 6 |
| UI/navegación | React Native Web, Expo Router, `lucide-react-native`, `@expo/vector-icons`, Space Grotesk, Expo Image |
| Cámara/archivos | `expo-camera`, `expo-image-picker`, `FormData`, `expo-secure-store` |
| Mapas | `react-native-maps`; Leaflet/React Leaflet para web; tiles de OpenStreetMap/ArcGIS y ruteo público OSRM |
| Backend | Node.js, Express 5, TypeScript 7, `pg` |
| Seguridad/archivos | `bcrypt`, `jsonwebtoken`, `cors`, `multer`, `dotenv` |
| Búsqueda visual | Servicio externo OpenCLIP, llamado por HTTP; URL configurable desde backend |
| Base de datos | PostgreSQL |

Los paquetes están separados por aplicación. Frontend ofrece scripts `start`, `android`, `ios`, `web` y `lint` (`expo lint`); backend ofrece `dev` (`tsx watch`), `build` (`tsc`) y `start` (`node dist/server.js`). Ningún paquete define un script `test`. `frontend/tsconfig.json` extiende la configuración Expo, usa modo estricto y alias `@/*`; backend también usa `strict`, `NodeNext` y compila `src` hacia `dist`.

El `.gitignore` raíz ignora `node_modules/`, `.env` y variantes, permite `.env.example`/`.env.template` y sus variantes con sufijo, ignora salidas Expo/build y `backend/uploads/alertas/`. No se cambiaron patrones ni archivos Git en esta auditoría.

## 3. Frontend

### Rutas y organización

Expo Router construye las rutas desde `frontend/src/app/`. El layout raíz carga Space Grotesk, monta `AuthProvider` y define un `Stack`; hay layouts separados para `(auth)` y `(tabs)`. Las cinco pestañas son inicio, explorar, cámara, notificaciones y perfil. `index.tsx` redirige a `/(auth)/splash`.

Rutas principales observadas:

- **Acceso:** `/(auth)/splash`, `welcome`, `login`, `register`.
- **Pestañas:** `/(tabs)/home`, `explore`, `camera`, `notifications`, `profile`.
- **Catálogo:** `/categorias/[audiencia]`, `/categories`, `/categoria/[categoria]`, `/productos`, `/producto/[id]`, `/comercios`, `/comercio/[id]`, `/comercio/categoria/[categoria]`, `/comercio/ubicacion/[id]`, `/filtros`.
- **Compra:** `/favoritos`, `/carrito`, `/checkout`, `/pago`, `/pedidos`, `/pedido/[id]`, `/seguimiento/[id]`.
- **Cuenta y soporte:** `/direcciones`, `/direccion/nueva`, `/editar-perfil`, `/metodos-pago`, `/configuracion`, `/privacidad-seguridad`, `/ayuda-soporte`.
- **Alertas/notificaciones:** `/crear-alerta`, `/alerta/[id]`, `/notificaciones/[id]`.

Las pantallas se apoyan en componentes en `features/<área>/components`, hooks y servicios. `components/` contiene elementos compartidos como `Screen`, `AppText` e `Input`; `theme/` centraliza colores, tipografía, espaciado, radios, sombras y animaciones. Varias pantallas conservan estilos locales con `StyleSheet`.

Hay un catálogo y mapeo de imágenes de categorías mantenido en frontend (`features/categories/constants/categoryCatalog.ts` y `categoryImages.ts`) además de categorías servidas desde PostgreSQL. Esto es una fuente de deriva posible entre el catálogo estático, la taxonomía del backend y los filtros.

### Transporte HTTP y estado

`frontend/src/services/api.ts` lee `EXPO_PUBLIC_API_URL`, quita barras finales y exporta `API_BASE_URL` y `API_ORIGIN`. La configuración ausente produce un error descriptivo al importar el módulo; no hay fallback al túnel anterior. `ApiService` añade el prefijo `/api` configurado y proporciona `get`, `post`, `postForm`, `put`, `patch` y `delete`. Las respuestas de error intentan extraer `message`, `error` o `detail`.

El token `trovia_token` se lee desde `localStorage` en web y `expo-secure-store` en iOS/Android. Las llamadas autenticadas añaden `Authorization: Bearer ...`. La mayoría de operaciones por dominio pasan por servicios en `features/home/services/`, más los servicios de auth, alertas, métodos de pago y búsqueda visual.

Excepciones y acoplamientos observados:

- `frontend/src/app/notificaciones/[id].tsx` importa directamente el cliente común `api` y hace llamadas allí en lugar de un servicio de notificaciones dedicado.
- Los servicios de alertas y búsqueda visual usan `fetch` para cargar una URI/Blob local antes de enviar el `FormData`; el envío al backend sí usa `api.postForm`.
- Los mapas llaman directamente servicios externos de mapas/rutas. No son llamadas a la API Trovia.
- Los servicios de varios dominios viven bajo `features/home/services`; `notifications` y `notificaciones` también son áreas distintas con nombres parecidos (alertas de búsqueda y avisos de pedidos, respectivamente).

### Recorridos de producto y comercio

- Inicio/explorar cargan categorías, productos y comercios desde los servicios. Los detalles navegan a rutas dinámicas de producto y comercio.
- Backend expone catálogo de lectura: comercios por categoría, categorías por audiencia, productos por búsqueda/categoría/comercio/precio/oferta/orden.
- Frontend tiene filtros de audiencia, talla y color; los componentes indican que talla/color (y parte de la selección de género) aún no están conectados como filtros completos. Backend no recibe filtros de talla, color o variantes.
- Los componentes de mapas de comercios y entrega combinan mapas externos. Hay recursos/URLs de imagen remotas de Unsplash usados como fallback en algunas pantallas.

### Favoritos

`favoritos` es por usuario autenticado. Frontend ofrece lectura, comprobación de estado, alta y baja por producto. La tabla lógica inferida se relaciona con usuario y producto. El backend hace la adición idempotente mediante consulta previa y `ON CONFLICT DO NOTHING`; la eliminación es física del vínculo favorito.

### Carrito

El carrito se persiste en PostgreSQL por usuario. Puede listar, agregar (cantidad por defecto 1), actualizar cantidad, borrar un producto o vaciarse. Las consultas unen carrito con productos, comercios y categorías activos. `useCart` recarga al enfocar la ruta y calcula un total visual en frontend; usa conversión numérica para precios. Las recomendaciones son los primeros ocho productos disponibles excluyendo los que ya están en el carrito, no un ranking personalizado.

### Checkout, pago y pedidos

1. `/checkout` carga datos del perfil y las direcciones del usuario. Pide teléfono si falta, selecciona una dirección existente (prioriza la principal) y permite añadir una dirección.
2. La pantalla continúa a `/pago` con `direccion_id`.
3. `/pago` vuelve a cargar el carrito y calcula el total presentado. `envioCents` está fijado a cero. El cliente puede elegir efectivo, tarjeta o QR, pero solo efectivo está habilitado; tarjeta y QR muestran mensajes de no disponibilidad.
4. En efectivo, el usuario introduce cuánto entregará. Frontend valida que el importe alcance el total y presenta un cambio estimado, pero no envía ni el total ni el cambio al servidor.
5. `POST /api/pedidos` envía `direccion_id`, `metodo_pago: EFECTIVO` y `monto_efectivo_cliente`. El backend vuelve a leer el usuario, teléfono, dirección propia y productos/precios del carrito. Calcula total y cambio en centavos enteros, valida el efectivo, e inserta pedido, entrega, detalles y pago en una transacción. Vacía el carrito antes del `COMMIT`; si falla una operación, revierte.
6. El pago se crea como `PENDIENTE`. Cancelar pedido cambia pagos pendientes a `ANULADO`. No hay endpoint de conciliación/confirmación de entrega que marque `PAGADO`.
7. La respuesta de creación incluye pago; los endpoints de listado y detalle de pedido no consultan ni incluyen el pago.

El hook ofrece `card` y `qr` en el estado de interfaz, pero el método de pedido backend solo acepta `EFECTIVO`. El checkout no integra los métodos de tarjeta guardados.

### Métodos de pago guardados

La pantalla `/metodos-pago` muestra los métodos guardados, permite marcarlos como principales y desactivarlos. Tiene estados vacío/carga/error. Explica que Trovia no almacena número completo ni CVV. Los servicios y backend modelan únicamente `TARJETA`, con metadatos: proveedor, identificador/token del proveedor, marca, últimos cuatro dígitos, expiración, titular, principal y activo. La API puede crear el registro, pero la pantalla no tiene flujo de vinculación/alta y se informa que dependerá de una pasarela futura.

### Alertas, notificaciones y búsqueda visual

- **Alertas de búsqueda:** el usuario puede guardar texto, categoría/comercio opcional, precio máximo, solo ofertas e imagen; activar/pausar o borrar. La imagen se sube al backend. Existe un campo de historial, pero no se encontró un job o servicio que busque coincidencias reales y mantenga ese historial; la función de actualización de historial del modelo no tiene consumidor visible.
- **Notificaciones de pedidos:** `/api/notificaciones` sincroniza bajo demanda el estado actual de pedidos con una fila por usuario/pedido/estado y entrega la lista; también permite marcar una o todas como leídas. No se observó envío push ni una tarea programada/event-driven.
- **Búsqueda visual:** la cámara puede enviar imagen como `FormData`. Backend usa Multer en memoria (límite 10 MB), llama al servicio OpenCLIP configurado en `OPEN_CLIP_URL` con `/search?limit=50` y cruza IDs devueltos con productos PostgreSQL. No hay credencial de autenticación ni rate limit en la ruta visible.

## 4. Backend y API

`backend/src/server.ts` configura Express, CORS, parsers JSON/urlencoded (10 MB), sirve `/uploads` desde el directorio local `uploads`, monta rutas bajo `/api`, define `/api` y `/api/health`, y devuelve JSON 404. Las rutas llaman servicios; estos consultan modelos, salvo operaciones con transacción/SQL directa en servicios de pedido y notificaciones. Solo búsqueda visual tiene controlador separado explícito.

`backend/src/config/database.ts` crea un `pg.Pool` usando variables `DB_*`. No configura SSL, parámetros de pool o manejo centralizado de eventos de conexión en el archivo visible. La aplicación carga `dotenv/config` desde esa configuración.

### Mapa de endpoints

Todas las rutas bajo los prefijos indicados llevan `/api` delante.

| Prefijo | Endpoints principales | Acceso |
|---|---|---|
| raíz | `GET /`, `GET /health` | Público |
| `/auth` | `POST /register`, `POST /login`; `GET /me`; `PUT /perfil`, `/telefono`, `/password`; `DELETE /account` | Registro/login públicos; resto Bearer JWT |
| `/comercios` | `GET /`, `GET /:id` | Público; lista admite filtro por categoría |
| `/categorias` | `GET /`, `GET /audiencia/:audiencia`, `GET /:id` | Público |
| `/productos` | `GET /`, `GET /:id` | Público; listado admite search, categoría, comercio, precios, ofertas, orden |
| `/favoritos` | `GET /`, `GET /:productoId/estado`, `POST /:productoId`, `DELETE /:productoId` | Bearer JWT |
| `/carrito` | `GET /`, `POST /:productoId`, `PUT /:productoId`, `DELETE /:productoId`, `DELETE /` | Bearer JWT |
| `/pedidos` | `GET /`, `POST /`, `PATCH /:pedidoId/cancelar`, `GET /:pedidoId` | Bearer JWT |
| `/alertas` | `GET /`, `POST /imagen`, `POST /`, `GET /:alertaId`, `PUT /:alertaId`, `DELETE /:alertaId` | Bearer JWT |
| `/direcciones` | `GET /`, `GET /:direccionId`, `POST /`, `PUT /:direccionId/principal` | Bearer JWT |
| `/entregas` | `GET /pedido/:pedidoId` | Bearer JWT; verifica pertenencia del pedido |
| `/metodos-pago` | `GET /`, `GET /:metodoPagoId`, `POST /`, `PUT /:metodoPagoId/principal`, `DELETE /:metodoPagoId` | Bearer JWT |
| `/notificaciones` | `GET /`, `PATCH /leidas`, `PATCH /:notificacionId/leida` | Bearer JWT |
| `/visual-search` | `POST /` | Público en el montaje actual |

La API no expone rutas para crear/editar/eliminar direcciones salvo crear y marcar principal; tampoco expone rutas para que operador/repartidor actualice ubicación, asigne repartidor o avance estados de pedido.

## 5. Autenticación y seguridad

Backend registra usuarios con `bcrypt` (coste 12), normaliza correo a minúsculas y genera JWT HS256 de siete días con `userId`. `authenticateToken` exige Bearer, verifica algoritmo, forma UUID y existencia de usuario no eliminado. Frontend guarda el token en SecureStore en móvil y en localStorage en web; `AuthContext` ejecuta `/auth/me` al iniciar para restaurar sesión. Logout solo elimina el token local. La eliminación de cuenta confirma contraseña y anonimiza la cuenta en lugar de borrar las filas históricas.

Riesgos observables en el código:

1. Tanto servicio de auth como middleware usan un fallback fijo de desarrollo si `JWT_SECRET` falta. En un despliegue mal configurado, cualquiera que conozca el código podría falsificar tokens. Debe exigirse una clave fuerte por configuración y evitar duplicar su inicialización.
2. Validación de credenciales es incompleta en backend: rutas revisan presencia, pero no aplican en servidor las reglas de contraseña/correo que sí aparecen en frontend. El backend es la autoridad y debe validar formato/límites.
3. Web guarda JWT en localStorage, accesible a JavaScript de la página si existe XSS; SecureStore es el almacenamiento usado en móvil.
4. La búsqueda visual es pública, admite imagen hasta 10 MB y no se observa limitación de frecuencia. Depende de un servicio externo que puede consumir recursos.
5. El controlador visual-search devuelve un mensaje genérico junto con `error.message` original en JSON; conviene no exponer detalles internos al cliente.
6. La carga de alertas acepta tipos MIME JPG/PNG/WEBP y limita a 5 MB, pero MIME declarado no verifica por sí solo el contenido real del archivo. El estático `/uploads` sirve todo lo que esté bajo `uploads`; revisar exposición/retención como política de producción.
7. `server.ts` imprime método, URL completa y origen de cada request. Las rutas pueden contener parámetros de búsqueda u otros datos de usuario; conviene sanitizar logs.
8. Los diagnósticos temporales de categorías imprimen host/schema y filas de audiencias; `server.ts` también reporta datos del servidor/schema y conteos al arranque. Son útiles en desarrollo, pero ruidosos y revelan detalles de infraestructura.
9. `/api/health` incluye la URL de OpenCLIP, que puede ser una dirección interna; separar estado de salud de configuración sensible/interna.
10. `EXPO_PUBLIC_API_URL` no se valida más allá de presencia, barra final y construcción de `URL`; un valor mal formado hace fallar el import del cliente API. La variable pública es configuración, no secreto.

## 6. PostgreSQL: entidades inferidas

Las tablas/campos de la tabla se obtuvieron de interfaces y sentencias SQL del repositorio. Los tipos declarados por TypeScript no equivalen al tipo real de columna. El repositorio no incluye DDL ni un mecanismo de migración.

| Tabla consultada | Columnas/campos observados en código |
|---|---|
| `users` | `id`, `name`, `email`, `password_hash`, `telefono`, `created_at`, `updated_at`, `deleted_at` |
| `audiencias` | `id`, `nombre`, `activo` |
| `categorias` | `id`, `nombre`, `icono`, `activo`, timestamps |
| `audiencia_categorias` | `audiencia_id`, `categoria_id`, `seccion`, `orden`, `activo` |
| `comercios` | `id`, `nombre`, `descripcion`, `categoria_id`, `direccion`, `ciudad`, `latitud`, `longitud`, `imagen_url`, `calificacion`, `horario_cierre`, `activo`, timestamps |
| `productos` | `id`, `nombre`, `descripcion`, `precio`, `precio_oferta`, `imagen_url`, `comercio_id`, `categoria_id`, `activo`, timestamps |
| `carrito` | `id`, `usuario_id`, `producto_id`, `cantidad`, timestamps |
| `favoritos` | `id`, `usuario_id`, `producto_id`, `created_at` |
| `direcciones` | `id`, `usuario_id`, `nombre`, `direccion`, `referencia`, `latitud`, `longitud`, `principal`, timestamps |
| `pedidos` | `id`, `usuario_id`, `direccion_id`, snapshot `nombre`/`telefono`/`direccion`/`referencia`, `total`, `estado`, timestamps |
| `pedido_detalles` | `id`, `pedido_id`, `producto_id`, `cantidad`, `precio_unitario`, `subtotal`, `created_at` |
| `entregas` | `id`, `pedido_id`, `repartidor_nombre`, `repartidor_telefono`, `latitud_actual`, `longitud_actual`, `tiempo_estimado_min`, timestamps |
| `metodos_pago` | `id`, `usuario_id`, `tipo`, `proveedor`, `proveedor_metodo_id`, `marca`, `ultimos4`, `exp_mes`, `exp_anio`, `titular`, `principal`, `activo`, timestamps |
| `pagos` | Esperado por `pedido.service.ts`: `id`, `pedido_id`, `metodo_pago`, `estado_pago`, `monto_efectivo_cliente`, `cambio_a_entregar`, timestamps. El usuario informó que creó la tabla manualmente; aquí no se verifica la instancia real. |
| `alertas` | `id`, `usuario_id`, `busqueda`, `categoria_id`, `comercio_id`, `precio_max`, `solo_ofertas`, `activa`, `estado_historial`, `imagen_url`, timestamps |
| `notificaciones` | `id`, `usuario_id`, `pedido_id`, `estado_pedido`, `tipo`, `titulo`, `descripcion`, `leida`, `created_at` |

Relaciones que muestran los joins y operaciones (la existencia y reglas exactas de FK/unique deben comprobarse contra DDL real):

```mermaid
erDiagram
  USERS ||--o{ DIRECCIONES : owns
  USERS ||--o{ CARRITO : owns
  USERS ||--o{ FAVORITOS : owns
  USERS ||--o{ PEDIDOS : places
  USERS ||--o{ METODOS_PAGO : saves
  USERS ||--o{ ALERTAS : creates
  USERS ||--o{ NOTIFICACIONES : receives
  AUDIENCIAS ||--o{ AUDIENCIA_CATEGORIAS : maps
  CATEGORIAS ||--o{ AUDIENCIA_CATEGORIAS : maps
  CATEGORIAS ||--o{ PRODUCTOS : classifies
  CATEGORIAS ||--o{ COMERCIOS : groups
  COMERCIOS ||--o{ PRODUCTOS : sells
  PRODUCTOS ||--o{ CARRITO : appears_in
  PRODUCTOS ||--o{ FAVORITOS : saved_as
  PEDIDOS ||--|{ PEDIDO_DETALLES : contains
  PRODUCTOS ||--o{ PEDIDO_DETALLES : snapshots
  PEDIDOS ||--o{ ENTREGAS : tracks
  PEDIDOS ||--o| PAGOS : payment
  PEDIDOS ||--o{ NOTIFICACIONES : status_history
  DIRECCIONES o|--o{ PEDIDOS : selected_for
  CATEGORIAS o|--o{ ALERTAS : filters
  COMERCIOS o|--o{ ALERTAS : filters
```

La cardinalidad de `pagos` se dibuja como cero/uno por pedido porque el usuario informó previamente que `pedido_id` es único; el repositorio, por sí solo, no define esa restricción. La creación del pedido trata pedido, entrega, detalles, pago y limpieza de carrito como unidad transaccional.

`pg` devuelve normalmente `NUMERIC` como string. El código de pedidos lo contempla convirtiendo los importes a centavos enteros; modelos de producto/carrito, sin embargo, tipan algunos precios como `number`. Esa diferencia de runtime/contrato debe normalizarse explícitamente.

## 7. Variables de entorno encontradas en código

Solo nombres hallados en fuentes; no se leyeron archivos de entorno ni se anotan valores:

| Variable | Consumidor | Uso |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `frontend/src/services/api.ts` | Base del backend incluyendo `/api`; ausencia produce error en import. |
| `PORT` | `backend/src/server.ts` | Puerto HTTP de Express; default en código si falta. |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `backend/src/config/database.ts` | Conexión PostgreSQL. |
| `JWT_SECRET` | `backend/src/services/auth.service.ts`, `backend/src/middleware/auth.middleware.ts` | Firma/verificación JWT; existe fallback de desarrollo inseguro si falta. |
| `FRONTEND_PUBLIC_URL` | `backend/src/server.ts` | Origen público opcional del frontend en CORS y respuestas/logs informativos. |
| `BACKEND_PUBLIC_URL` | `backend/src/server.ts` | URL pública informativa del backend; no cambia puerto/escucha Express. |
| `OPEN_CLIP_URL` | `backend/src/server.ts`, `backend/src/services/visual-search.service.ts` | URL de la API OpenCLIP para búsqueda visual y diagnóstico. |

No se identificaron otras variables por búsqueda de referencias `process.env`/`EXPO_PUBLIC_*` en código de aplicación.

## 8. Problemas, decisiones pendientes e incompletitud

### Verificados

- **Frontend no pasa TypeScript:** `frontend/src/app/comercio/categoria/[categoria].tsx` en línea 994 pasa `unisexImage`, propiedad que no existe en `StoreAudienceFilterProps` de `frontend/src/features/comercios/components/StoreAudienceFilter.tsx` (TS2322).
- **Backend pasa TypeScript:** `backend/node_modules/.bin/tsc.cmd --noEmit` terminó correctamente.
- **Lint no comprobado:** el script de frontend existe (`expo lint`), pero `eslint` no está instalado en `frontend/node_modules/.bin`; no se instaló nada ni se invocó un comando que pudiera descargar dependencias.
- **Tests:** no existe script `test` en ninguno de los `package.json` revisados.
- **Migraciones:** no se encontró DDL/migration SQL en el repositorio.
- **Git:** al inicio la rama era `main` y había una cantidad importante de cambios previos staged, unstaged y untracked. No se limpiaron ni prepararon archivos.

### Funcionalidad incompleta

- Pago con tarjeta y QR es solo una opción visual que termina con error de no disponible; checkout solo crea efectivo contra entrega.
- Métodos de pago guardados pueden listarse/seleccionarse como principal/desactivarse, pero no existe UI de alta ni integración con pasarela, y el checkout no los consume.
- Pago en efectivo empieza `PENDIENTE`; no hay endpoint o actor visible que confirme recepción del dinero y lo cambie a `PAGADO`. Pedido detalle/listado tampoco incluyen pago.
- La tarifa de entrega es fija en cero en la pantalla de pago. No hay reglas de cobertura, tarifa ni cálculo de envío en backend.
- El modelo de entrega incluye repartidor y ubicación, y el servicio tiene funciones de actualización/asignación, pero la API expone únicamente lectura para el cliente. No se ve el canal operativo que actualiza coordenadas o asigna repartidor.
- Alertas permiten registrar criterios, pero no se encontró matching, scheduler ni procesamiento que actualice `estado_historial` con resultados de productos.
- Notificaciones reflejan estados de pedido solo cuando el usuario consulta; no se observó push, event bus ni scheduler.
- No se ve gestión de vendedores/comercios, alta/edición de productos, stock, tallas, colores, variantes ni reserva de inventario.
- Filtros frontend de talla/color/género no corresponden a parámetros soportados por la API de productos.
- No hay endpoints de edición o eliminación de direcciones.

### Riesgos de arquitectura y calidad

- `pedido.service.ts` ejecuta SQL directo para el checkout transaccional, mientras `pedido.model.ts` todavía contiene funciones de crear pedido/detalles y vaciar carrito que no tienen referencias fuera de ese archivo. Hay dos caminos conceptuales para persistir pedidos.
- `notificacion.service.ts` también ejecuta SQL directo; es consistente con su rol de coordinación, aunque se aparta del patrón de modelos usado en otras áreas.
- El transporte está centralizado en general, pero la ruta de detalle de notificación llama directamente a `api`; parte de los servicios de dominio está agrupada bajo `home` y hay áreas en inglés/español.
- Las respuestas de PostgreSQL `NUMERIC` no siempre coinciden con tipos TypeScript (`number` vs string).
- La carga de carrito de pedido excluye productos inactivos con `AND p.activo = TRUE`, pero el vaciado elimina todo el carrito del usuario tras la compra; en ese caso productos inactivos desaparecerían del carrito sin estar en detalles del pedido. Conviene decidir y validar este comportamiento.
- La lectura de carrito y precios ocurre dentro de transacción, pero no se observó bloqueo de filas ni reserva de inventario; operaciones concurrentes/cambios de stock no están modelados.
- `frontend/README.md` no documenta arquitectura, configuración API, backend, ni pasos de desarrollo reales.
- Hay comentario obsoleto con URL placeholder Cloudflare en el servicio frontend de búsqueda visual; no es la URL usada por el transporte.

## 9. Archivos principales para futuras tareas

| Responsabilidad | Archivos |
|---|---|
| Reglas del proyecto | `AGENTS.md`, `frontend/AGENTS.md` |
| Inicio/layout/rutas | `frontend/src/app/_layout.tsx`, `frontend/src/app/(auth)/_layout.tsx`, `frontend/src/app/(tabs)/_layout.tsx` |
| Cliente HTTP/base URL | `frontend/src/services/api.ts` |
| Auth frontend | `frontend/src/store/AuthContext.tsx`, `frontend/src/auth/services/auth.service.ts`, `frontend/src/auth/validation.ts` |
| Checkout | `frontend/src/app/checkout.tsx`, `frontend/src/app/pago.tsx`, `frontend/src/features/checkout/hooks/useCheckoutDelivery.ts`, `useCheckoutPayment.ts`, `frontend/src/features/home/services/pedido.services.ts` |
| Carrito/favoritos | `frontend/src/features/carrito/hooks/useCart.ts`, `frontend/src/features/home/services/carrito.services.ts`, `favorito.services.ts` |
| Backend HTTP | `backend/src/server.ts`, rutas relacionadas bajo `backend/src/routes/` |
| Auth backend | `backend/src/middleware/auth.middleware.ts`, `backend/src/services/auth.service.ts`, `backend/src/models/user.model.ts` |
| Orden/pago/entrega | `backend/src/routes/pedido.routes.ts`, `backend/src/services/pedido.service.ts`, `backend/src/models/pedido.model.ts`, `backend/src/models/entrega.model.ts` |
| Métodos guardados | `backend/src/routes/metodo-pago.routes.ts`, `backend/src/services/metodo-pago.service.ts`, `backend/src/models/metodo-pago.model.ts` |
| PostgreSQL | `backend/src/config/database.ts`, modelos bajo `backend/src/models/` |
| Búsqueda visual/uploads | `backend/src/routes/visual-search.routes.ts`, `backend/src/controllers/visual-search.controller.ts`, `backend/src/services/visual-search.service.ts`, `backend/src/middleware/upload.middleware.ts` |

## 10. Verificaciones de esta auditoría

- Frontend: TypeScript `--noEmit` ejecutado; falla por el error TS2322 documentado.
- Backend: TypeScript `--noEmit` ejecutado; correcto.
- Lint: no ejecutado; falta ESLint local y no se instalaron dependencias.
- Tests: no ejecutados; no hay scripts `test` declarados.
- No se ejecutaron consultas SQL ni se conectó a PostgreSQL.
- No se modificó código, configuración, `.env`, uploads, dependencias ni staging. Solo se crearon los dos documentos enumerados.
