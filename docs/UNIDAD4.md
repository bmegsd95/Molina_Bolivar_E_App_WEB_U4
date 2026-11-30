# Guía de verificación y publicación — Unidad 4

## Desarrollo local
Usar Node 24.15 o posterior de la rama 24. Desde la raíz: `npm ci`, `npm run test:unit -- --run`, `npm run build`. En backend: `npm install` (genera package-lock.json; incluirlo en Git), `npm test`. A partir de entonces usar `npm ci` también en backend.
Crear PostgreSQL y un rol LOGIN taskflow_app sin pertenencia a roles administrativos, con contraseña aleatoria mediante el proveedor. Ejecutar database/schema.sql como propietario. Comprobar permisos efectivos con `SELECT current_user;` y `SELECT has_table_privilege(current_user,'public.tareas','TRUNCATE');` (esperado false), además de verificar que no es propietario ni tiene permisos administrativos. En proveedores gestionados revisar permisos heredados y acceso de red; restringir al servidor cuando sea compatible. Para local copiar backend/.env.example a backend/.env y rellenar los valores. Generar token con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. No compartirlo en capturas. Ejecutar `npm run dev` en backend y en otra terminal `npm run dev` en raíz tras copiar .env.example a .env. Abrir http://localhost:5173, Mis tareas, introducir clave y conectar. No usar información personal para demostración.

## Publicación propuesta (confirmar plataformas con docente)
- PostgreSQL gestionado: ejecutar esquema como propietario; usar URL TLS del rol limitado en backend (verificar certificado, por ejemplo sslmode=verify-full si lo admite el proveedor). No usar parámetros que deshabiliten la validación del certificado.
- Render: raíz backend, build `npm ci` (después de generar y subir lockfile), start `npm start`, health check `/health`, Node 24 compatible, NODE_ENV=production, DATABASE_URL, DEMO_TOKEN, FRONTEND_URL exacta sin barra final. TRUST_PROXY solo si se verifica que existe exactamente un proxy confiable. PORT suministrado por plataforma. Revisar logs.
- Vercel: raíz del repositorio, build `npm run build`, output `dist`, VITE_API_URL=https://URL-REAL-API sin barra final. Configurar la URL real del front-end en backend y volver a desplegar. Probar rutas directas y PWA.
- La clave compartida es un control de acceso de demostración, no autenticación multiusuario; entregar al docente por canal privado y rotarla luego. No incluirla en VITE_* ni en repositorio.

## Pruebas y evidencia
Registrar fecha, commit, entorno y resultado real: GET /health 200; sin token GET /tareas 401; origen permitido recibe Access-Control-Allow-Origin; origen no permitido no recibe esa cabecera. Con token crear tarea (201), consultar, completar (200), reiniciar servidor y comprobar persistencia, eliminar (204), consultar inexistente (404), título inválido (400). Capturar sin Authorization ni URL de conexión. Verificar HTTPS y ausencia de secretos en build. Revisar logs con estado y latencia.

## Respaldo y rollback
Con herramientas PostgreSQL compatibles, como propietario de respaldo: `pg_dump --format=custom --file=taskflow.dump` usando PGHOST, PGUSER, PGDATABASE y autenticación segura (no escribir contraseña en historial). Guardar cifrado fuera del repo. Restaurar en base de prueba vacía con `pg_restore --no-owner --no-privileges --dbname=taskflow_prueba taskflow.dump`, usando conexión autorizada; comparar conteos y muestras. Reaplicar permisos si corresponde. No restaurar directamente sobre producción. Antes de desplegar etiquetar commit estable; ante fallo volver a despliegues previos de front y API compatibles o redeploy del commit etiquetado; comprobar health y CRUD. Si cambia esquema, planificar migraciones compatibles y restauración separada.

## Rendimiento
Lighthouse móvil en producción: registrar puntuación, LCP, tres ejecuciones comparables. API: usar una prueba GET /tareas con token, concurrencia 2, duración 10 s, en entorno propio/autorizado; respetar limitación de solicitudes (máximo 120/min por cliente, no desactivarla en producción). Alternativa: 20 GET secuenciales y medir mediana y p95 mediante script perf.mjs. Comparar antes/después bajo mismas condiciones y documentar optimización real. No presentar resultados simulados.

## Pendientes
Generar lockfile backend, ejecutar build y pruebas Vue, pruebas de integración y despliegue, verificar permisos y respaldos, mediciones y rollback, informe de dos páginas. El archivo db.json se conserva únicamente como referencia local, no se usa por la API. Revisar si se desea eliminarlo del repositorio por sus datos personales de ejemplo.
