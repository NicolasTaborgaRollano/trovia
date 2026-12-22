# Respaldo y reversión de detalles de producto e inventario

La migración `202611060001_product_details_inventory_reviews_features.sql`
y su extensión `202611060002_pedido_idempotency.sql` aún no deben ejecutarse
sin una copia de seguridad verificada y una ventana de mantenimiento.

## Respaldo previo

Desde PowerShell, con las variables de conexión ya disponibles en el entorno,
crear un dump custom sin poner la contraseña en la línea de comandos:

```powershell
pg_dump --format=custom --file="trovia-pre-migracion.dump" --host="$env:DB_HOST" --port="$env:DB_PORT" --username="$env:DB_USER" --dbname="$env:DB_NAME"
```

`pg_dump` solicitará la contraseña si no existe un mecanismo local de
credenciales. Mantener el dump fuera del repositorio y verificarlo con:

```powershell
pg_restore --list "trovia-pre-migracion.dump" > $null
```

## Secuencia de despliegue

1. Confirmar espacio, respaldo legible y ventana de mantenimiento.
2. Aplicar las migraciones `0001` y `0002` en ese orden.
3. Desplegar el backend/frontend compatibles con esas columnas.
4. Mantener `INVENTORY_CONTROL_ENABLED` desactivado hasta cargar y verificar
   existencias reales.
5. Habilitar idempotencia en el cliente nuevo; solicitudes antiguas sin clave
   reciben `400` y deben actualizarse antes de volver a confirmar compras.

## Reversión protegida

Primero desplegar una versión anterior de la aplicación y drenar las
solicitudes activas. El esquema es aditivo; si hay datos nuevos, mantener las
columnas y tablas es la reversión de menor riesgo y la versión anterior puede
seguir usando sus campos previos.

Solo si se decide retirar los datos nuevos, ejecutar primero
`202611060002_pedido_idempotency.down.sql` y después
`202611060001_product_details_inventory_reviews_features.down.sql`. Ambos
scripts se detienen antes de eliminar objetos si encuentran claves de
idempotencia, reseñas, características, stock no cero o pedidos con descuento
registrado. No limpian datos ni usan `CASCADE`.

Si una reversión protegida se detiene, conservar el esquema y los datos. Para
recuperación de emergencia, restaurar el dump en una base separada y recuperar
selectivamente la información necesaria; no sobrescribir la base activa ni
eliminar datos como parte de una recuperación automática.
