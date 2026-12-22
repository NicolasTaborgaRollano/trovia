# Trovia — instrucciones para Codex

## 1. Qué es Trovia

Trovia es una aplicación de moda y comercio que conecta a compradores con comercios y productos. No es una aplicación de restaurantes ni de entrega de comida.

Sus categorías principales son Ropa, Calzado, Chamarras, Accesorios, Gym y Joyería.

## 2. Stack tecnológico

### Frontend

- React Native
- Expo
- Expo Router
- TypeScript

### Backend

- Node.js
- Express
- TypeScript
- PostgreSQL

## 3. Estructura principal

- `frontend/src/app/`: rutas y pantallas organizadas con Expo Router.
- `frontend/src/features/`: funciones de producto agrupadas por área, como carrito, checkout, comercios, favoritos y pedidos.
- `frontend/src/components/`: componentes compartidos de interfaz.
- `frontend/src/services/`: infraestructura compartida para llamadas HTTP.
- `frontend/src/theme/`: tokens y configuración visual.
- `backend/src/routes/`: definición de endpoints HTTP.
- `backend/src/services/`: lógica de negocio y coordinación de operaciones.
- `backend/src/models/`: acceso a PostgreSQL.
- `backend/src/middleware/`: autenticación, carga de archivos y otros procesos de Express.
- `backend/src/config/`: configuración del backend y conexiones externas.

Mantén esta organización por features y capas. Antes de crear una carpeta, archivo o abstracción nuevos, comprueba si la estructura existente ya ofrece un lugar adecuado.

## 4. Reglas de arquitectura

- Mantén responsabilidades claras entre pantallas, componentes, servicios, rutas y modelos.
- Reutiliza componentes y utilidades existentes antes de crear otros nuevos.
- Evita duplicar lógica de negocio, validación, manejo de errores o llamadas HTTP.
- No cambies patrones de arquitectura generales como parte de una tarea puntual, salvo que la tarea lo requiera.
- Evita modificar archivos que no estén relacionados con el objetivo solicitado.
- No cambies la UI salvo que la tarea lo requiera.
- No hagas refactors generales como parte de una corrección puntual, salvo que sean necesarios para resolverla.
- Reporta los problemas detectados fuera del alcance, pero no los corrijas automáticamente.

## 5. Reglas para frontend

- Usa TypeScript y conserva los tipos de datos de las funciones y respuestas de API.
- Mantén compatibilidad con Expo Router y sus convenciones de rutas.
- Coloca la lógica específica de una función en su carpeta correspondiente bajo `frontend/src/features/`.
- Reutiliza componentes existentes antes de crear nuevos.
- Las pantallas deben delegar las peticiones a los servicios existentes; no deben implementar su propio transporte HTTP.
- No hardcodees URLs del backend en pantallas, componentes ni hooks.
- Sigue usando el cliente HTTP y la configuración centralizados existentes.
- Mantén los cambios visuales limitados al alcance de la tarea.

## 6. Reglas para backend

- Usa TypeScript y conserva la separación actual entre rutas, servicios, modelos y middleware.
- Las rutas deben encargarse de la interfaz HTTP y validaciones de entrada básicas; la lógica de negocio debe vivir en servicios.
- El acceso a PostgreSQL debe seguir los patrones existentes en `backend/src/models/`.
- No dupliques operaciones SQL o reglas de negocio en rutas y controladores.
- Mantén compatibilidad con las versiones y configuración actuales de Express y Node.js.
- No agregues dependencias sin justificar por qué son necesarias y revisar si el proyecto ya tiene una alternativa.

## 7. Reglas para API y servicios

- Centraliza las llamadas HTTP en los servicios existentes del frontend.
- Usa el cliente común de `frontend/src/services/` para transporte, encabezados y manejo de errores.
- Mantén las rutas de API y los servicios de frontend alineados en nombres, métodos, parámetros y formatos de respuesta.
- Define o actualiza los tipos de solicitud y respuesta cuando cambie un contrato.
- No envíes al cliente datos sensibles que no necesite.
- Maneja errores de manera consistente y evita ocultar fallos inesperados.

## 8. Reglas para PostgreSQL

- Usa consultas parametrizadas; nunca construyas SQL concatenando datos de usuario.
- Mantén las operaciones que deben ser atómicas dentro de una transacción.
- No supongas que existen tablas, columnas o restricciones sin comprobar el modelo actual.
- No modifiques directamente el esquema de una base de datos existente como parte de una tarea de código.
- Si una funcionalidad requiere cambios de esquema, primero propone el SQL o la migración necesaria y explica su impacto antes de ejecutarla.
- No elimines columnas, tablas, restricciones ni datos sin autorización explícita.
- No registres contraseñas, tokens ni otros secretos en logs.

## 9. Reglas de seguridad

- Nunca leas ni muestres el contenido de archivos `.env` ni de otros archivos con secretos.
- No incluyas secretos en código, respuestas HTTP, logs, ejemplos ni commits.
- No agregues `.env`, `node_modules`, credenciales, artefactos de compilación ni archivos generados a Git.
- Valida y limita los datos que llegan desde clientes y archivos subidos.
- Conserva la autenticación y autorización existentes en los endpoints protegidos.
- No debilites controles de seguridad para facilitar el desarrollo local.

## 10. Archivos y uploads

- No modifiques, muevas ni elimines archivos dentro de `backend/uploads/` salvo que la tarea lo requiera explícitamente.
- Considera los archivos de `backend/uploads/` como datos de ejecución, no como código fuente.

## 11. Dependencias

- No cambies versiones de dependencias ni ejecutes `npm update`, `npm audit fix --force` o comandos equivalentes sin autorización.
- Si hace falta una dependencia nueva, explica primero por qué no puede resolverse con las dependencias existentes.

## 12. Reglas para Git

- No ejecutes commits automáticamente.
- No hagas push, rebase, reset ni otras operaciones que alteren el historial salvo que el usuario lo solicite.
- No elimines archivos locales ni descartes cambios del usuario.
- Antes de preparar o quitar archivos del staging, informa qué rutas se verían afectadas y confirma que la acción forma parte de la tarea autorizada.
- Revisa `git status` antes y después de cambios relacionados con Git.
- Nunca agregues `.env`, `node_modules`, secretos ni archivos generados al índice.

## 13. Cómo debe trabajar Codex antes de modificar código

- Lee las instrucciones aplicables, incluido este archivo y cualquier `AGENTS.md` más específico.
- Para cambios grandes, analiza primero los archivos relacionados y resume el flujo actual.
- Para cambios que involucren varios módulos, frontend y backend, autenticación, base de datos o arquitectura, muestra primero un plan antes de escribir código.
- Identifica los componentes, servicios, contratos y modelos existentes que podrían reutilizarse.
- Define el alcance mínimo que satisface la solicitud.
- No inspecciones secretos ni modifiques archivos ajenos a la tarea.
- Si una decisión bloquea el trabajo o cambia materialmente el alcance, pregunta antes de continuar.

## 14. Cómo debe verificar sus cambios

- Después de cambios relevantes, ejecuta las comprobaciones disponibles y pertinentes, como TypeScript, lint o tests.
- Usa los scripts definidos en los `package.json` correspondientes; no inventes comandos sin comprobarlos.
- Si una comprobación no existe o no puede ejecutarse, indícalo claramente.
- Revisa `git diff` y `git status` para comprobar que los cambios se limitan al alcance solicitado.
- Al terminar, informa exactamente qué archivos fueron modificados y qué verificaciones se ejecutaron, junto con sus resultados.
