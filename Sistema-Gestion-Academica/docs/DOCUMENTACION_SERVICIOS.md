# Documentación de servicios web

**Sistema de Gestión Académica: versión 3.0.0 (Express + React)**

## Información general

- **URL base:** `http://localhost:3000` (con `npm start` desde la carpeta raíz del proyecto).
- **Formato:** todas las peticiones y respuestas usan JSON. Las peticiones con cuerpo deben enviar `Content-Type: application/json`.
- **Autenticación:** el login entrega un **token JWT**. Las rutas de programas y estudiantes exigen el encabezado `Authorization: Bearer <token>`. El token dura 8 horas (configurable con `JWT_EXPIRA`).
- **Base de datos:** SQLite, en el archivo `backend/data/academico.db`. Los datos se conservan al reiniciar el servicio.
- **Códigos HTTP usados:** 200, 201, 400 (datos no válidos), 401 (sin sesión o autenticación fallida), 404, 405 (método no permitido), 409 (conflicto), 413 (cuerpo demasiado grande), 500.

## Organización del backend

Cada petición pasa por estas capas:

```
Petición del frontend
  │
  ├─ Middlewares globales (app.js)
  │    registrarPeticiones → cors → express.json
  │
  ├─ Rutas (rutas/index.js → rutas/*.rutas.js)
  │    asocian URL + método con su cadena de middlewares y su controlador
  │
  ├─ Middlewares de la ruta
  │    requiereAutenticacion → validarId → cargarEstudiante / cargarPrograma → validarCuerpo
  │
  ├─ Controlador (controladores/*.controlador.js)
  │    aplica la regla de negocio y arma la respuesta
  │
  ├─ Repositorio (repositorios/*.js) → SQLite
  │
  └─ Si algo falla: manejarErrores (middlewares/errores.js) responde el error en JSON
```

| Middleware | Archivo | Qué hace |
|---|---|---|
| `registrarPeticiones` | `middlewares/registrarPeticiones.js` | Muestra en consola método, ruta, código y tiempo de cada petición |
| `requiereAutenticacion` | `middlewares/autenticacion.js` | Verifica el token JWT; si falta o no es válido responde 401 |
| `validarId` | `middlewares/validaciones.js` | Revisa que `:id` sea un entero; si no, responde 400 |
| `validarCuerpo(validador)` | `middlewares/validaciones.js` | Ejecuta las reglas de validación del cuerpo; si hay errores responde 400 con `detalles` |
| `cargarEstudiante` / `cargarPrograma` | `middlewares/recursos.js` | Busca el registro por id; si no existe responde 404 |
| `metodoNoPermitido(...)` | `middlewares/errores.js` | Responde 405 cuando el método no está permitido en la ruta |
| `rutaNoEncontrada` | `middlewares/errores.js` | Responde 404 para rutas de la API que no existen |
| `manejarErrores` | `middlewares/errores.js` | Convierte cualquier error en una respuesta JSON con su código |

## Resumen de servicios

| Servicio | Método | Ruta | Requiere token |
|---|---|---|---|
| Registro de usuario | POST | `/api/auth/registro` | No |
| Inicio de sesión | POST | `/api/auth/login` | No |
| Perfil de la sesión | GET | `/api/auth/perfil` | Sí |
| Listar programas | GET | `/api/programas` | Sí |
| Crear programa | POST | `/api/programas` | Sí |
| Consultar programa | GET | `/api/programas/{id}` | Sí |
| Renombrar programa | PUT | `/api/programas/{id}` | Sí |
| Eliminar programa | DELETE | `/api/programas/{id}` | Sí |
| Listar / buscar estudiantes | GET | `/api/estudiantes?buscar=texto` | Sí |
| Registrar estudiante | POST | `/api/estudiantes` | Sí |
| Consultar estudiante | GET | `/api/estudiantes/{id}` | Sí |
| Actualizar estudiante | PUT | `/api/estudiantes/{id}` | Sí |
| Eliminar estudiante | DELETE | `/api/estudiantes/{id}` | Sí |

---

## 1. Servicios de autenticación

### 1.1 Registro de usuario

**Solicitud:** `POST /api/auth/registro`

```json
{ "usuario": "betsy_mendez", "contrasena": "clave2026" }
```

**Validaciones**

- `usuario`: obligatorio, entre 4 y 20 caracteres, solo letras, números y guion bajo. No distingue mayúsculas.
- `contrasena`: obligatoria, entre 8 y 64 caracteres, con al menos una letra y un número.

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 201 | Registro exitoso | `{"mensaje":"Registro exitoso."}` |
| 400 | Datos no válidos | `{"error":"Datos no válidos.","detalles":["La contraseña debe tener al menos 8 caracteres."]}` |
| 409 | El usuario ya existe | `{"error":"El usuario ya existe."}` |

### 1.2 Inicio de sesión

**Solicitud:** `POST /api/auth/login` con el mismo cuerpo del registro.

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 200 | Autenticación satisfactoria | `{"mensaje":"Autenticación satisfactoria.","usuario":"betsy_mendez","token":"eyJhbGciOi..."}` |
| 400 | Faltan campos | `{"error":"Datos no válidos.","detalles":["La contraseña es obligatoria."]}` |
| 401 | Usuario inexistente o contraseña incorrecta | `{"error":"Error en la autenticación: usuario o contraseña incorrectos."}` |
| 405 | Se usó un método distinto de POST | `{"error":"Método no permitido. Use POST."}` |

Por seguridad, el servicio responde igual cuando el usuario no existe y cuando la contraseña es incorrecta.

### 1.3 Perfil

`GET /api/auth/perfil` con token → 200 `{"usuario":"betsy_mendez"}`.

### 1.4 Respuestas del middleware de autenticación

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 401 | No se envió el encabezado `Authorization` | `{"error":"Debe iniciar sesión para acceder a este recurso."}` |
| 401 | Token alterado, inventado o vencido | `{"error":"La sesión no es válida o ha expirado. Inicie sesión nuevamente."}` |

---

## 2. Servicios de programas académicos

Un programa tiene `id` (número) y `nombre` (texto único, entre 5 y 80 caracteres; los espacios sobrantes se eliminan).

| Solicitud | Respuestas |
|---|---|
| `GET /api/programas` | 200 `{"total":5,"programas":[{"id":1,"nombre":"Análisis y Desarrollo de Software (ADSO)"}, ...]}` |
| `POST /api/programas` `{"nombre":"Desarrollo Multimedia"}` | 201 `{"mensaje":"Programa creado correctamente.","programa":{"id":6,"nombre":"Desarrollo Multimedia"}}` · 400 nombre inválido · 409 `{"error":"Ya existe un programa con ese nombre."}` |
| `GET /api/programas/{id}` | 200 `{"programa":{"id":1,"nombre":"..."}}` · 400 id no numérico · 404 `{"error":"Programa no encontrado."}` |
| `PUT /api/programas/{id}` `{"nombre":"ADSO Renombrado"}` | 200 `{"mensaje":"Programa actualizado correctamente.","programa":{...}}` · 400 · 404 · 409 |
| `DELETE /api/programas/{id}` | 200 `{"mensaje":"Programa eliminado correctamente."}` · 404 · 409 `{"error":"No se puede eliminar el programa porque tiene estudiantes asignados."}` |

Al renombrar un programa, en la misma transacción se actualiza el nombre en los estudiantes que lo tienen asignado.

---

## 3. Servicios de estudiantes

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | número | Lo asigna el servidor | Identificador único |
| `nombres` | texto | Sí | Entre 3 y 60 caracteres, solo letras y espacios |
| `documento` | texto | Sí | Solo números, entre 6 y 10 dígitos, único |
| `correo` | texto | Sí | Formato válido, máximo 80 caracteres |
| `fechaNacimiento` | fecha | Sí | AAAA-MM-DD, fecha real, no futura y no anterior a 1900 |
| `programa` | texto | Sí | Nombre de un programa existente |
| `fechaRegistro` | fecha | Lo asigna el servidor | Fecha de creación del registro |

### 3.1 Listar y buscar

`GET /api/estudiantes` o `GET /api/estudiantes?buscar=fernanda` (coincide con parte del nombre o del documento).

```json
{
  "total": 1,
  "estudiantes": [
    {
      "id": 1,
      "nombres": "María Fernanda Gómez",
      "documento": "1020304050",
      "correo": "maria@correo.com",
      "fechaNacimiento": "2003-05-14",
      "programa": "Análisis y Desarrollo de Software (ADSO)",
      "fechaRegistro": "2026-12-04"
    }
  ]
}
```

### 3.2 Consultar, registrar, actualizar y eliminar

| Solicitud | Respuestas |
|---|---|
| `GET /api/estudiantes/{id}` | 200 `{"estudiante":{...}}` · 400 `{"error":"El identificador debe ser un número entero."}` · 404 `{"error":"Estudiante no encontrado."}` |
| `POST /api/estudiantes` (todos los campos) | 201 `{"mensaje":"Estudiante registrado correctamente.","estudiante":{...}}` · 400 con `detalles` · 409 `{"error":"Ya existe un estudiante registrado con este documento."}` |
| `PUT /api/estudiantes/{id}` (todos los campos) | 200 `{"mensaje":"Estudiante actualizado correctamente.","estudiante":{...}}` · 400 · 404 · 409 |
| `DELETE /api/estudiantes/{id}` | 200 `{"mensaje":"Estudiante eliminado correctamente."}` · 404 |

El estudiante puede conservar su mismo documento al actualizarse; solo se rechaza si pertenece a otra persona.

Ejemplo de error de validación (400):

```json
{
  "error": "Datos no válidos.",
  "detalles": [
    "El nombre no puede contener números.",
    "El documento solo puede contener números.",
    "La fecha de nacimiento no puede ser una fecha futura."
  ]
}
```

---

## 4. Errores generales

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 404 | La ruta de la API no existe | `{"error":"Ruta no encontrada."}` |
| 405 | Método no permitido en la ruta (incluye el encabezado `Allow`) | `{"error":"Método no permitido. Use GET, PUT, DELETE."}` |
| 400 | El cuerpo no es JSON válido | `{"error":"El cuerpo de la petición debe ser JSON válido."}` |
| 413 | El cuerpo supera 100 KB | `{"error":"El cuerpo de la petición es demasiado grande."}` |
| 500 | Error inesperado del servidor | `{"error":"Error interno del servidor."}` |

---

## 5. Seguridad

- Las contraseñas se guardan como hash scrypt con sal aleatoria, nunca en texto plano.
- Las rutas de programas y estudiantes exigen un token JWT firmado con `JWT_SECRETO`.
- El inicio de sesión responde igual si el usuario no existe o si la contraseña es incorrecta.
- CORS solo permite el origen del frontend configurado (`ORIGEN_FRONTEND`).
- Las consultas SQL usan parámetros preparados, lo que evita la inyección SQL.
- React muestra los datos como texto, lo que evita la inyección de HTML en la interfaz.
