# CLDC App (Expo + React Native + TypeScript)

App móvil del Comité Lince de Deportes de Contacto, conectada a `ComiteLince.Api` (ASP.NET + Supabase).
Incluye las vistas de **estudiante**, **instructor**, **comité** (Panel, Calendario y Perfil; es de solo lectura) y **administrador** (Inicio, Usuarios, Catálogos y Perfil).

## Arquitectura
- `src/app` rutas de Expo Router (`login`, `(tabs)/talleres|calendario|perfil`)
- `src/features/<feature>/{api,storage,types}` lógica por funcionalidad
- `src/shared/{api,components,constants,hooks,types}` código común

## Correr
Requisitos: Node 22.13+ (o 24.3+), y **Expo Go para SDK 58** en el teléfono (o un development build).

1. API (carpeta de la API). Usa el perfil `lan`, que escucha en toda la red:
   ```
   dotnet run --launch-profile lan
   ```
   En Windows, permite el puerto 5080 en el Firewall (red privada) la primera vez.
2. App:
   ```
   npm install
   npx expo install --fix      # alinea las versiones exactas del SDK 58
   npx expo-doctor             # opcional: diagnóstico
   npx expo start
   ```
3. No necesitas configurar la IP: la app toma la de tu PC desde el servidor de Expo y usa el puerto 5080.
   Solo si la API está en otro lado, copia `.env.example` a `.env` y descomenta `EXPO_PUBLIC_API_URL`.
   Teléfono y PC deben estar en la misma red Wi-Fi.

Banderas en `.env`: `EXPO_PUBLIC_USE_MOCK_AUTH` (login simulado) y `EXPO_PUBLIC_USE_MOCK_DATA` (datos de ejemplo). Ambas en `false` usan la API real.

## Contrato con la API
| Pantalla | Endpoint | Rol | Respuesta |
|---|---|---|---|
| Login | `POST /api/auth/login` `{ login, password }` | público | `{ token, expira, idUsuario, rol, idEstudiante, idInstructor }` |
| Talleres / Perfil | `GET /api/mi/resumen` | estudiante | `{ estudiante, talleres[], horasSemestre, horasHistorico }` |
| Calendario | `GET /api/mi/calendario` | estudiante | `[{ idSesion, idTaller, taller, fecha, horaInicio, horaFin, asistio }]` |
| Panel (filtros) | `GET /api/comite/filtros` | comité | `{ talleres[], periodos[], idPeriodoActual }` |
| Panel | `GET /api/comite/panel?idTaller=&idPeriodo=` | comité | `{ taller, periodo, instructor, horasAcumuladas, horasEmitidas, totalMiembros, miembrosGanados, miembrosPerdidos, porCarrera[], porSemestre[] }` |
| Calendario | `GET /api/comite/sesiones?anio=&mes=` | comité | `[{ idSesion, idTaller, taller, fecha, horaInicio, horaFin, instructor, asistentes }]` (solo sesiones ya realizadas) |
| Detalle de sesión | `GET /api/comite/sesiones/{id}` | comité | sesión + `instructorNumero`, `duracionHoras`, `alumnos[]` que asistieron |
| Inicio | `GET /api/admin/resumen` | administrador | `{ usuariosTotal, usuariosActivos, porRol[], registros }` |
| Usuarios | `GET/POST /api/admin/usuarios`, `GET/PUT/DELETE /api/admin/usuarios/{id}`, `PUT /api/admin/usuarios/{id}/password` | administrador | cuentas de acceso `{ idUsuario, login, rol, idEstudiante, idInstructor, activo, nombre }` |
| Catálogos | CRUD de `/api/talleres`, `/carreras`, `/periodos`, `/instructores`, `/estudiantes`, `/horarios-taller`, `/taller-periodo` | administrador | ver `features/admin/catalogos.ts` |

Todos los endpoints exigen un rol (`[Authorize(Roles = ...)]`); solo `POST /api/auth/login` es público. Si se agrega un endpoint sin rol, la API no arranca (`EnsureAllEndpointsRoleProtected`).

`/api/mi/*` son endpoints nuevos (ver `api-endpoints-mi`). Los tipos están en `features/auth/types.ts` y `features/talleres/types.ts`.

- `rol` es `estudiante`, `instructor`, `comite` o `administrador`. La primera cuenta de administrador se crea con `api/Database/crear_usuario_administrador.sql`.
- Errores: el login responde `{ mensaje }` en 401; el resto, ProblemDetails. Un 401 con sesión iniciada cierra la sesión.
- El token dura 60 minutos (`Jwt:ExpireMinutes`). La app descarta una sesión guardada si ya expiró.
- **Pendientes** = horas registradas − horas emitidas (mínimo 0); se calcula en `features/talleres/api/talleresApi.ts` porque la API solo guarda emitidas y registradas.
