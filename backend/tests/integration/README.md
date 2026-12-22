# Pruebas de concurrencia de pedidos

`pedido.integration.test.mts` solo acepta una base local llamada exactamente
`trovia_integration_test`, conectada por `localhost`, `127.0.0.1` o `::1`, con
un rol que no sea superusuario y pueda crear esquemas. No acepta la base
`trovia` ni conexiones remotas.

El proceso crea un esquema de prueba con prefijo `trovia_it_` y conserva sus
filas y objetos al terminar para que no se borren datos automáticamente. La
base de integración debe ser desechable. La clave de conexión se entrega al
proceso mediante `TROVIA_TEST_DATABASE_URL`; no se guarda en archivos del
repositorio ni se imprime.

Ejecuta desde `backend` con:

```text
npm run test:integration:pedidos
```

Sin `TROVIA_TEST_DATABASE_URL`, la suite se marca como omitida y no abre una
conexión. No apuntes esta variable a la base de desarrollo real.
Recrea manualmente la base desechable cuando quieras retirar los esquemas de
pruebas acumulados.
