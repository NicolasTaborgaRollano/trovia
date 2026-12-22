# Auditoría técnica de la base de datos Trovia

**Fecha:** 13 de diciembre de 2026  
**Alcance realizado:** revisión estática del backend y de sus migraciones. La inspección de la instancia PostgreSQL no pudo completarse: el conector disponible no permitió confirmar la base y devolvió un error de autenticación. Por ello, este documento separa los hechos del repositorio de los puntos pendientes de validar en la base real.

## A. Estado general

**Estado de la base principal: no determinado.** No se pudo confirmar que la conexión apuntara a `trovia`; no se emitieron consultas de inventario ni de datos. En consecuencia no es posible afirmar si la base está operativa, si su esquema coincide con el backend o si contiene datos íntegros.

El backend usa PostgreSQL mediante `pg` (`Pool`) y consultas SQL parametrizadas en modelos y servicios; no se observa un ORM. En el código actual hay dependencias activas de las columnas `productos.stock`, `pedidos.inventario_descontado`, `pedidos.clave_idempotencia` y de las tablas `producto_resenas` y `producto_caracteristicas`.

## B. Inventario

### Estado verificado

- Los archivos de migración presentes son `202611060001_product_details_inventory_reviews_features.sql` y `202611060002_pedido_idempotency.sql`, junto con sus reversas. La primera declara cambios para `public.productos`, `public.pedidos`, y crea `public.producto_resenas` y `public.producto_caracteristicas`. La segunda agrega `pedidos.clave_idempotencia` y un índice único parcial.
- Las tablas referenciadas por consultas del backend incluyen: `users`, `productos`, `comercios`, `categorias`, `audiencias`, `audiencia_categorias`, `favoritos`, `carrito`, `pedidos`, `pedido_detalles`, `entregas`, `pagos`, `direcciones`, `metodos_pago`, `alertas`, `notificaciones`, `producto_resenas` y `producto_caracteristicas`. Es una lista derivada de código, no confirma que existan en PostgreSQL.
- No se encontró un ejecutor de migraciones ni una tabla de historial declarada en el directorio de migraciones. La suite de integración prepara un esquema efímero por su cuenta, pero eso no es un historial de migraciones de la base principal.
- La suite de integración declara `trovia_integration_test` como base permitida y construye tablas de prueba en un esquema temporal. No se ejecutó.

### No verificable sin conexión

Esquemas y tablas reales, columnas y tipos, nulabilidad y defaults, recuentos, PK/FK, UNIQUE/CHECK, índices, secuencias, estadísticas, tablas vacías, objetos obsoletos, huérfanos, duplicados, migraciones registradas y cualquier diferencia real con el código. No se puede confirmar el estado de las bases auxiliares.

## C. Integridad de datos

No se inspeccionaron filas: no hay resultados concretos sobre nulos, duplicados, referencias huérfanas, precios/cantidades negativos, stock, estados ni fechas. Tampoco se verificó si hay pedidos sin detalles.

Reglas que el repositorio espera o aplica:

- La migración 0001 define `productos.stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)` y `pedidos.inventario_descontado BOOLEAN NOT NULL DEFAULT FALSE`.
- La migración 0002 permite claves idempotentes nulas o de 16–128 caracteres con formato restringido, y crea unicidad por `(usuario_id, clave_idempotencia)` solo para claves no nulas.
- La migración 0001 define reseñas con puntuación de 1 a 5 y unicidad `(producto_id, usuario_id)`; las características requieren nombre no vacío y orden no negativo.
- El servicio de pedidos resta stock bajo condición `stock >= cantidad` y, al cancelar, puede restituirlo si `inventario_descontado` está activo. La consistencia de esos datos existentes sigue pendiente de lectura.

## D. Migraciones

| Migración | Evidencia del repositorio | Estado en la base |
|---|---|---|
| `202611060001_product_details_inventory_reviews_features.sql` | Agrega `productos.stock`, restricción no negativa, `pedidos.inventario_descontado`; crea reseñas, características e índice de características. | Pendiente de verificar; no se obtuvo historial ni esquema real. |
| `202611060002_pedido_idempotency.sql` | Agrega `pedidos.clave_idempotencia`, CHECK de formato e índice único parcial. | Pendiente de verificar; no se obtuvo historial ni esquema real. |

No se halló tabla/archivo de seguimiento de migraciones en las rutas revisadas. No puede concluirse que no exista en la base, ya que no se accedió a ella. Los scripts `.down.sql` son reversas, no evidencia de ejecución. No se ejecutó ninguna migración.

## E. Compatibilidad con backend

- **Hallazgo confirmado en código:** `backend/src/models/producto.model.ts` consulta `producto_resenas` y `producto_caracteristicas` para el detalle del producto. Estas tablas se crean en la migración 0001. Si la migración no está aplicada, esa consulta es incompatible con el esquema; si sí se aplicó, este punto concreto queda alineado por la definición del script. El estado real no pudo resolverse.
- **Hallazgo confirmado en código:** el carrito y el flujo de pedidos usan `productos.stock`; el servicio de pedidos también lee/escribe `inventario_descontado` y `clave_idempotencia`. Sus definiciones se encuentran en las migraciones 0001/0002. La presencia real de esas columnas no está confirmada.
- Los modelos consultan además las tablas listadas en la sección B. No fue posible comparar ninguna de ellas con el catálogo real de PostgreSQL ni validar tipos o campos obligatorios.
- En `backend/src/models/categoria.model.ts`, la función `findCategoriasByAudiencia` registra en consola base, usuario, esquema, dirección y puerto de la conexión. Es una observación estática de seguridad operacional: evitar que esos metadatos se expongan en logs accesibles fuera del entorno local.

## F. Rendimiento

No se pudieron inspeccionar índices ni estadísticas (`pg_stat_*`), ni se ejecutaron `EXPLAIN` o conteos. Por tanto no hay diagnóstico de rendimiento basado en la instancia.

Definiciones de índices observadas en migraciones: `idx_producto_caracteristicas_producto_orden` sobre `(producto_id, orden, created_at, id)` y `uq_pedidos_usuario_clave_idempotencia` sobre `(usuario_id, clave_idempotencia)` con predicado `clave_idempotencia IS NOT NULL`. No se puede comprobar si están creados, duplicados, usados o si faltan índices sobre otras FK.

## G. Problemas encontrados

### ALTO — No se pudo validar la base principal

- **Descripción:** el análisis de esquema, datos e historial no pudo ejecutarse.
- **Afectado:** base de datos `trovia` y bases auxiliares.
- **Evidencia:** la primera consulta de identidad fue rechazada por la lista de funciones permitidas del conector; la consulta de catálogo posterior falló con `SQLSTATE 28P01` (autenticación). No se confirmó nombre de base, servidor ni rol.
- **Consecuencia:** no se puede certificar estado operativo ni integridad; cualquier conclusión sobre los datos sería especulativa.
- **Solución recomendada:** restablecer el acceso del conector de solo lectura y repetir primero la consulta de identidad (`current_database`, servidor y rol). Continuar solo tras confirmar `trovia` y distinguir las bases de prueba.

### ALTO — Dependencia condicional de migraciones no verificadas

- **Descripción:** consultas de producto y pedidos dependen de objetos añadidos por las dos migraciones disponibles.
- **Afectado:** `backend/src/models/producto.model.ts`, `backend/src/services/pedido.service.ts`, `backend/src/models/carrito.model.ts`; migraciones 0001/0002.
- **Evidencia:** referencias activas a las cinco columnas y tablas indicadas en las secciones A y E; definiciones presentes solo en las migraciones revisadas.
- **Consecuencia:** si alguna migración falta o quedó parcial, las rutas involucradas pueden fallar en ejecución o en operaciones de compra/cancelación.
- **Solución recomendada:** comprobar en solo lectura las columnas, tablas, restricciones e índices reales y comparar con cada migración antes de proponer cualquier cambio.

### MEDIO — Sin historial de migraciones identificable en el repositorio

- **Descripción:** no se observó runner ni registro local de aplicación.
- **Afectado:** `backend/migrations/`.
- **Evidencia:** el directorio contiene SQL y reversas, sin mecanismo de tracking visible.
- **Consecuencia:** no hay evidencia desde el repositorio para distinguir migraciones aplicadas, pendientes o parcialmente aplicadas.
- **Solución recomendada:** identificar el procedimiento de despliegue usado y revisar el catálogo real. Si no hay historial en la instancia, documentar la limitación antes de decidir cómo llevarlo.

### BAJO — Logs de diagnóstico incluyen metadatos de conexión

- **Descripción:** el modelo de categorías imprime base, usuario, esquema, servidor y puerto.
- **Afectado:** `backend/src/models/categoria.model.ts`, `findCategoriasByAudiencia`.
- **Evidencia:** consultas `current_database()`, `current_user`, `current_schema()`, `inet_server_addr()` e `inet_server_port()` seguidas de `console.log`.
- **Consecuencia:** los logs pueden revelar detalles internos de infraestructura.
- **Solución recomendada:** retirar o restringir el diagnóstico a un canal local protegido cuando se autorice trabajo de corrección.

No se clasifica como problema confirmado ningún dato corrupto, huérfano, índice ausente o columna/tipo discordante, porque no se consultó la base.

## H. Plan de corrección

1. Recuperar acceso de solo lectura del conector y comprobar identidad de servidor/base/rol; abortar si no es `trovia`.
2. Repetir el inventario de esquema, columnas, restricciones, FKs, índices y secuencias; obtener conteos aproximados de catálogo.
3. Comprobar existencia de las tablas/columnas de migraciones 0001 y 0002 y buscar historial de migraciones; comparar con los archivos SQL sin ejecutarlos.
4. Ejecutar comprobaciones de integridad de solo lectura para relaciones y reglas de negocio, limitando consultas sobre tablas grandes.
5. Contrastar todas las tablas y columnas SQL del backend con el catálogo, priorizando catálogo de productos, reseñas/características y checkout/inventario.
6. Entregar una actualización de este informe con resultados concretos y, solo entonces, priorizar propuestas de cambio. No se hizo ninguna modificación en esta auditoría.

## Consultas de diagnóstico propuestas

Estas consultas no se ejecutaron. Deben correrse únicamente después de confirmar que la sesión está conectada a `trovia`. Los conteos exactos de tablas grandes pueden ser costosos; se prefiere `pg_class.reltuples` como aproximación.

```sql
-- Identidad de la sesión (confirmar trovia antes de continuar)
SELECT current_database(), current_user, current_schema(),
       inet_server_addr(), inet_server_port(), version();

-- Tablas y estimación de filas por esquema
SELECT n.nspname AS esquema, c.relname AS tabla,
       c.reltuples::bigint AS filas_aproximadas
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind IN ('r', 'p')
  AND n.nspname NOT IN ('pg_catalog', 'information_schema')
ORDER BY n.nspname, c.relname;

-- Columnas, tipos, nullabilidad y defaults
SELECT table_schema, table_name, ordinal_position, column_name,
       data_type, udt_name, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
ORDER BY table_schema, table_name, ordinal_position;

-- Constraints y acciones referenciales
SELECT ns.nspname AS esquema, rel.relname AS tabla, con.conname,
       con.contype, pg_get_constraintdef(con.oid) AS definicion
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_namespace ns ON ns.oid = rel.relnamespace
WHERE ns.nspname NOT IN ('pg_catalog', 'information_schema')
ORDER BY ns.nspname, rel.relname, con.conname;

-- Índices existentes
SELECT schemaname, tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY schemaname, tablename, indexname;
```

**Límite de evidencia:** no se expusieron credenciales ni se leyó el archivo `.env`. No se modificó la base. La única escritura de esta tarea es este informe solicitado.
