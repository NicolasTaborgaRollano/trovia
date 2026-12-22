# Trovia: plan incremental comercial y financiero

## Alcance y preflight

Diseño preparado el 2026-12-21 contra PostgreSQL 18.4 mediante consultas `SELECT` con la conexión existente del backend. No se ejecutó ningún SQL de migración ni DML. El preflight confirmó que no existen en `public` las tablas nuevas propuestas (`marcas`, `marca_usuarios`, `comercio_usuarios`, `compras`, `viajes_entrega`, las tablas financieras, de efectivo ni de liquidación), ni las columnas nuevas de enlace (`marca_id`, `compra_id`, `viaje_entrega_id`, `payment_transaction_id`, `estado_aprobacion`). Los nombres de constraints existentes de `pagos` (`chk_pagos_metodo`, `chk_pagos_estado`) se conservaron; las migraciones no los sustituyen.

El repositorio ya tiene cambios locales en muchos archivos. Este trabajo añadió archivos nuevos de migración y este documento; no modificó archivos de aplicación ni las migraciones existentes.

El `backend/package.json` revisado no define un comando de migración ni se identificó un runner/version table existente. Antes de producción se debe acordar quién ejecuta y registra estas versiones, con bloqueo de concurrencia y verificación de checksum; no ejecutar archivos manualmente en paralelo.

### Baseline de datos y restricciones

La inspección previa de integridad encontró 28 pedidos (26 `CANCELADO`, 2 `PENDIENTE`), 2 pagos (uno `EFECTIVO/ANULADO`, uno `EFECTIVO/PENDIENTE`), 24 entregas, 6 comercios, 18 productos y 18 variantes. Hay 26 pedidos sin pago (25 cancelados, uno pendiente), cuatro pedidos cancelados sin entrega y un pedido pendiente con detalles de dos comercios. No se encontraron filas huérfanas en las FKs verificadas. `entregas` carece actualmente de estado; `pagos` tiene `UNIQUE(pedido_id)` y sus checks aceptan solo EFECTIVO y los estados existentes. `productos.sucursal_id` es nullable, no tiene tabla/FK y está nulo en los 18 productos. Estos datos justifican no crear compras ni asignaciones históricas automáticamente.

## Inventario y orden

| Orden | Migración | Dependencias y propósito |
|---|---|---|
| 1 | `202612210001_commercial_hierarchy.sql` | `users`, `comercios`. Crea marcas y membresías, agrega vínculo opcional marca–sucursal y estado de aprobación. No asigna marcas ni estados a comercios históricos. |
| 2 | `202612210002_purchases_and_branch_orders.sql` | `users`, `comercios`, `pedidos`, `pedido_detalles`. Crea compra global, añade enlaces anulables a pedido y tarifa de delivery; añade snapshots para nuevos detalles. No agrupa pedidos históricos ni reconstruye nombres pasados. |
| 3 | `202612210003_delivery_trips.sql` | `users`, `entregas`. Crea viajes y extiende la entrega individual. No enlaza repartidores ni define estados históricos. |
| 4 | `202612210004_financial_ledger_and_fee_rules.sql` | `users`, `comercios`. Crea reglas de tarifa, cuentas y ledger de partida doble. Sin saldos materializados ni cuentas históricas precargadas. |
| 5 | `202612210005_payment_transactions_allocations_refunds.sql` | Migraciones 2 y 4, `pagos`. Crea cobros globales, asignaciones por pedido y reembolsos por asignación; añade un enlace nullable desde el pago legado. Conserva sus reglas actuales de efectivo. |
| 6 | `202612210006_cash_and_shop_settlements.sql` | Migraciones 3, 4 y 5. Crea adelantos/recaudos, liquidación diaria de repartidor y liquidaciones comerciales con autorización manual. |

Las migraciones `*.down.sql` están en orden inverso natural y detienen el rollback si ya existen filas o asociaciones nuevas. Son apropiadas solo para deshacer una instalación vacía de la fase; no son un mecanismo de reversión de movimientos financieros ya utilizados.

## Semántica propuesta

- `comercios` sigue siendo la sucursal física y el destino canónico de `productos.comercio_id`. `marcas` agrupa comercios. No se crea una segunda tabla `sucursales`.
- `marca_usuarios` permite un titular activo por marca; `comercio_usuarios` permite un encargado activo por sucursal. Las membresías inactivas se conservan como historial.
- `productos.sucursal_id` queda intacta, sin poblarla ni utilizarla.
- `compras` representa el checkout completo. Cada `pedidos` nuevo representa una sucursal y referencia tanto `compras` como `comercios`. La pareja compra/comercio es única.
- Los pedidos históricos conservan `compra_id` y `comercio_id` nulos. Aunque algunos podrían inferirse de sus detalles actuales, la migración no hace esa inferencia porque el catálogo pudo cambiar desde la compra.
- El pedido conserva `total` como subtotal de sus productos durante compatibilidad; la tarifa de delivery se guarda por pedido. `compras.total_cliente` es la suma de productos, delivery, servicio y tarifa del proveedor cobrada al cliente. La comisión Trovia se retiene del bruto de productos y no se agrega como otro cargo al cliente.
- `payment_transactions` es la fuente del cobro general. `payment_allocations` tiene una fila por pedido/sucursal y sus componentes monetarios. Una restricción diferida verifica que la suma de asignaciones concilie con el cobro al confirmar la transacción.
- `pagos` permanece. Su constraint vigente solo admite `EFECTIVO`; por eso no se amplió a QR/tarjeta. El enlace nullable permite asociar la fila legada a una transacción nueva cuando el flujo compatible la cree. El nuevo backend deberá leer el sistema central para QR/tarjeta.
- Las reglas de tarifa expresan porcentaje como puntos porcentuales (por ejemplo, `10.0000` significa 10 %), un fijo opcional y una base (`PRODUCTOS`, `IMPORTE_CLIENTE`, `POR_PEDIDO`, `TARIFA_DELIVERY`). No hay reglas precargadas: faltan porcentajes y tarifas aprobados. La tarifa de proveedor se modela con pagador `CLIENTE`.
- Las cuentas son dimensiones para ledger, no saldos. Límites de adelanto/obligación del repartidor son nullable y no tienen valores inventados; el flujo de efectivo debe permanecer deshabilitado hasta que Trovia defina límites y cuentas.
- Ledger registra partidas débito/crédito iguales, de moneda coincidente, y rechaza UPDATE/DELETE. Toda corrección se registra en otra transacción con referencia `reversa_de_id`.
- Reembolsos se vinculan a una asignación de pedido. Cancelar una sucursal no cancela automáticamente el resto de la compra.
- La autoridad de una liquidación comercial queda representada por `autorizada_por_user_id` y marca de tiempo. Los permisos reales todavía deben implementarse en backend; la FK no sustituye autorización.
- Las asignaciones de pago y movimiento de caja usan UUID/FKs. No se crean filas de marcas, cuentas o repartidores por los datos actuales.

## Compatibilidad de checkout y dominio

El backend debe agrupar los artículos por `productos.comercio_id` consultado desde base de datos, validar todas las variantes/precios/stock y calcular importes en servidor. En una única transacción local debe crear `compras`, un pedido por comercio, sus detalles/snapshots y asignaciones; inventario debe bloquearse y ajustarse con condición de stock para evitar carreras. La llamada al proveedor externo no debe permanecer dentro de una transacción SQL larga: se persiste primero el intento idempotente y se completa mediante respuesta/callback idempotente.

`compras.clave_idempotencia` guarda la clave del checkout. La restricción histórica de `pedidos(usuario_id, clave_idempotencia)` solo permite una fila con una clave por usuario; para pedidos por sucursal el servicio deberá crear claves de pedido deterministas y acotadas por compra+comercio, o cambiar esa política en una migración revisada. No se debe repetir directamente la clave global para todos los pedidos. El replay busca primero la compra por usuario/clave global y devuelve todos sus pedidos.

`payment_allocations` es la base para reembolsar/cancelar una parte. Las operaciones deben bloquear la compra/asignación y comparar la suma de reembolsos completados y pendientes para no exceder el importe. El resultado remoto del proveedor se guarda con su referencia/idempotencia; el ledger solo registra cobros/reembolsos confirmados.

Una entrega permanece por pedido (`entregas.pedido_id` sigue siendo único), con sus coordenadas individuales. `viajes_entrega` agrupa varias entregas y asigna el repartidor mediante `users.id`. Falta elegir si se permite un pedido sin viaje o si toda entrega debe estar dentro de un viaje.

## Archivos que necesitarán cambios en una fase posterior

### Backend

- `src/models/pedido.model.ts`, `src/services/pedido.service.ts`, `src/routes/pedido.routes.ts`: compra, split por comercio, replay idempotente, cancelación individual, preservación de inventario y snapshots.
- `src/models/carrito.model.ts`, `src/services/carrito.service.ts`: agrupar por comercio y validar que ninguna variante ajena se agregue al pedido de una sucursal.
- `src/models/producto.model.ts`, `src/services/producto.service.ts`, `src/routes/producto.routes.ts`: autoridad de catálogo/inventario por `comercio_id`; el endpoint actual es lectura y aún no hay gestión de comercio.
- `src/models/comercio.model.ts`, `src/services/comercio.service.ts`, `src/routes/comercio.routes.ts`: alta, revisión, aprobación y consulta autorizada de marca/sucursal.
- `src/models/user.model.ts`, `src/services/auth.service.ts`, `src/routes/auth.routes.ts`, `src/middleware/auth.middleware.ts`: membresías, roles y alcance tienda/marca. Hoy el modelo `users` no proporciona esos permisos.
- `src/models/entrega.model.ts`, `src/services/entrega.service.ts`, `src/routes/entrega.routes.ts`: asignar `users.id`, crear/actualizar viaje y mantener tracking por entrega.
- `src/models/metodo-pago.model.ts`, `src/services/metodo-pago.service.ts`, `src/routes/metodo-pago.routes.ts`: mantener métodos guardados separados de pagos; añadir adaptadores solo cuando haya proveedores reales configurados.
- Nuevos módulos/rutas de pagos, tarifas, ledger, efectivo, reembolsos y liquidaciones. No hay actualmente rutas de transacciones financieras centralizadas.
- `src/server.ts`: registrar rutas de las nuevas áreas una vez implementadas.

### Frontend

- `src/features/checkout/**`, `src/app/pago.tsx`, `src/features/home/services/pedido.services.ts`: enviar checkout global, mostrar pedidos por tienda y resultados del pago.
- `src/features/home/services/carrito.services.ts` y las pantallas de pedido/carrito: mostrar agrupación por sucursal y estado individual.
- `src/features/home/services/comercio.services.ts`, `producto.services.ts` y pantallas de comercio/producto: mantener el catálogo público y añadir administración solo en una aplicación/área autenticada.
- `src/features/home/services/entrega.services.ts`, `src/features/seguimiento/**`: mostrar entrega por pedido y viaje agrupador sin perder tracking individual.
- `src/store/AuthContext.tsx` y pantallas de autenticación: selección/cambio de ámbito o rol si el usuario pertenece a varias marcas/sucursales.
- No se encontró una interfaz frontend de alta/aprobación de comercios ni de administración de sucursales en el árbol revisado.

## Respaldo y restauración

Antes de cada ventana de migración, generar un respaldo consistente custom-format del servidor/base, guardar fuera del repositorio con control de acceso y verificarlo con `pg_restore --list`. Ejemplo a ejecutar por el operador, sin guardar la contraseña en el comando:

```powershell
pg_dump --format=custom --dbname="host=localhost port=5432 dbname=trovia user=trovia_codex" --file="D:\Backups\trovia-pre-finance.dump"
pg_restore --list "D:\Backups\trovia-pre-finance.dump"
```

La restauración se ensaya primero en una instancia/base vacía aislada, nunca con `--clean` contra producción. Después se comparan catálogos, conteos, pedidos/pagos y totales. Una reversión de esquema en producción se permite solo si no hay datos nuevos dependientes; si ya hubo dinero, la recuperación es forward-fix y compensaciones contables, no borrar ledger.

## Riesgos abiertos

1. Una sola compra puede distribuirse entre sucursales, pero la regla de entrega (un viaje por sucursal o consolidación) y el cálculo exacto del total de compra deben confirmarse.
2. Falta definir moneda distinta de BOB, IVA/impuestos, redondeo, tarifas reales y vigencia de reglas; el primer esquema restringe BOB y no crea reglas.
3. El fee de proveedor está a cargo del cliente, pero falta confirmar base de cálculo, presentación/consentimiento y si aplica a efectivo (la propuesta permite configurarlo por método; la regla comercial deberá configurarlo en 0 para métodos no sujetos).
4. Falta una identidad de repartidor y proceso de onboarding; no asignar `users` por nombres/teléfonos antiguos.
5. Falta timezone oficial para el cierre diario. `fecha_operativa` debe calcularse con una zona configurada y probada, no con UTC implícito.
6. `financial_accounts` no crea cuentas por defecto. El alta de una sucursal debe aprovisionar su cuenta dentro de un flujo autorizado y transaccional.
7. La suma de reembolsos, adelantos y liquidaciones por entidad excede las capacidades de un CHECK por fila; el servicio debe usar transacciones, locks y restricciones idempotentes.
8. Los down de datos quedan intencionalmente bloqueados una vez usados. Probarlos solo en una base temporal sin operaciones económicas.

## Pruebas requeridas antes de producción

- Integridad de FKs y restricciones, moneda BOB, redondeo y conciliación de `compras.total_cliente` con asignaciones.
- Checkout con uno y varios comercios; ningún detalle cruzado; pedidos idempotentes ante doble clic/reintento.
- Concurrencia de última unidad/stock de variante y dos checkouts simultáneos.
- Callback QR/tarjeta repetido, timeout, rechazo y referencia externa duplicada; credenciales/proveedores reales en entorno de prueba del proveedor, sin mocks presentados como integración real.
- Reembolsos totales/parciales simultáneos por una sucursal y conservación de pedidos hermanos.
- Ledger balanceado, moneda coincidente, rechazo de UPDATE/DELETE, compensación y replay idempotente.
- Efectivo: adelanto dentro del límite, exceso de límite rechazado, cobro/cambio, obligación diaria, pago repetido y conciliación por pedido.
- Liquidación comercial: sin autorización rechazada, aprobación financiera registrada, pago idempotente y total no superior al neto elegible.
- Acceso: titular de marca ve sus comercios, encargado ve solo su comercio, repartidor solo sus viajes/saldo/liquidaciones, usuario sin permiso denegado.
- Compatibilidad: consulta y cancelación de pedidos históricos sin compra/comercio asignados; pagos/entregas históricos sin identidad o estados nuevos; no fabricar asignaciones.
- Restaurar dump en entorno aislado y validar conteos y constraints.
- Probar `down` solo en una base de ensayo vacía; en base con datos debe fallar con mensaje claro.

## Estado de esta fase

Archivos SQL y este plan preparados. El parser SQL incluido en dependencias pudo analizar parte de las sentencias simples, pero rechazó sentencias que incluyen `ALTER TABLE ... CHECK`, cuerpos PL/pgSQL y `CREATE CONSTRAINT TRIGGER`; sus errores no prueban que PostgreSQL las rechace. No se ejecutaron migraciones, consultas de escritura, pruebas contra PostgreSQL ni cambios de backend/frontend. Antes de programar la ventana se debe validar cada script en una copia aislada de PostgreSQL 18.4 y revisar planes/tiempos de locks.
