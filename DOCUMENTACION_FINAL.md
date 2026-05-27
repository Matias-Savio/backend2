# Sistema de Autenticación Híbrido con Node.js

## 1. Presentación del proyecto

Este proyecto implementa un backend híbrido de autenticación con:

- Login local con Passport + JWT.
- OAuth con GitHub (habilitado cuando existen credenciales).
- Sesiones con express-session + connect-mongo.
- Protección por JWT y por rol.

Objetivo arquitectónico:
Separar responsabilidades por capas para facilitar mantenimiento, seguridad y demostración técnica del flujo real de autenticación.

## 2. Arquitectura del proyecto

```text
src/
  config/           # variables de entorno y conexión a MongoDB
  api/v1/controllers/  # lógica de negocio por endpoint
  api/v1/models/        # modelo User
  api/v1/routes/       # rutas públicas y protegidas
  middleware/           # Passport, middlewares de seguridad y errores
  utils/                # utilidades JWT y bcrypt
```

### Explicación de capas

- config: carga variables de entorno y conecta MongoDB, con fallback a MongoMemoryServer para desarrollo local.
- models: modelo User con rol y password hash.
- routes: registro, login, refresh, logout, perfil y rutas admin.
- controllers: respuestas y lógica de acceso a datos.
- middlewares: Passport, JWT, validación y manejo de errores.
- strategies: Local (registro), JWT, GitHub (opcional).

### Diagrama del flujo

1. Cliente envia POST /api/v1/auth/register o /login.
2. El backend valida credenciales y genera JWT.
3. Se devuelve accessToken en body y se guarda authToken como cookie HttpOnly.
4. Las rutas protegidas validan JWT mediante Passport.
5. El rol determina acceso a rutas admin.

## 3. Implementación técnica

### Registro

Endpoint: POST /api/v1/auth/register

Ejemplo real verificado:

- Status: 201
- Respuesta: {"message":"Usuario registrado correctamente","user":{...}}

### Login local con Passport + JWT

Endpoint: POST /api/v1/auth/login

Ejemplo real verificado:

- Status: 200
- Cookie: authToken=...; HttpOnly; SameSite=Lax
- Body: accessToken, refreshToken, user

### OAuth GitHub

La estrategia está preparada cuando se definen:

- GITHUB_CLIENT_ID
- GITHUB_CLIENT_SECRET
- GITHUB_CALLBACK_URL

Si no existen credenciales, el sistema avisa que OAuth está desactivado y sigue funcionando con login local.

### Sistema de sesiones

- express-session habilitado.
- connect-mongo almacena sesiones.
- En desarrollo local, el proyecto usa MongoMemoryServer cuando no hay DB real disponible.

### Rutas protegidas

- GET /api/v1/users/profile -> requiere JWT.
- GET /api/v1/users/ -> requiere rol admin.

## 4. Seguridad y decisiones arquitectónicas

- El rol vive en el modelo User y se incluye en el JWT para autorización por rol.
- Se mitigó CSRF usando cookies HttpOnly + SameSite=Lax y no se exponen tokens sensibles al cliente web.
- El entorno local usa MongoMemoryServer y secretos por defecto; producción debe usar .env real.
- Se usa cookie + JWT porque el token se envía al cliente para APIs y la cookie mantiene la sesión web.
- Si el rol cambia, el JWT ya emitido seguirá siendo válido hasta su expiración; la validación debe renovarse con un nuevo login o refresh.

## 5. Evidencia de funcionamiento verificada

Comandos probados en esta sesión:

1. Registro
   STATUS 201
   BODY {"message":"Usuario registrado correctamente",...}

2. Login
   STATUS 200
   SET-COOKIE: authToken=...; HttpOnly; SameSite=Lax
   BODY incluye accessToken y refreshToken

3. Ruta protegida
   STATUS 200
   BODY {"message":"Perfil del usuario",...}

4. 401 / 403
   - Sin token: 401
   - Con token de usuario normal en ruta admin: 403

5. Logout
   STATUS 200
   SET-COOKIE limpia authToken, refreshToken y connect.sid

## 6. Instrucciones de instalación

1. Instalar dependencias:
   npm install
2. Copiar .env.example a .env y ajustar variables.
3. Ejecutar:
   npm start

Variables principales:

- PORT
- SECRET
- JWT_SECRET
- REFRESH_SECRET
- DB_URI
- GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET / GITHUB_CALLBACK_URL

## 7. Estado final del proyecto

El backend quedó funcional y corregido para:

- arrancar con dependencias reales,
- usar rutas correctas,
- emitir JWT + cookie,
- proteger rutas por JWT y rol,
- funcionar con MongoDB real o MongoMemoryServer en desarrollo.
