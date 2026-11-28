# Documentación de servicios web

**Sistema de Gestión Académica: evidencia GA7-220501096-AA5-EV03**

## Información general

- **URL base:** `http://localhost:3000` (con `npm start` desde la carpeta `proyecto`).
- **Formato:** todas las peticiones y respuestas usan JSON. Las peticiones con cuerpo deben enviar el encabezado `Content-Type: application/json`.
- **Base de datos:** SQLite, en el archivo `data/usuarios.db`. Los datos se conservan al reiniciar el servicio.
- **Códigos HTTP usados:** 200 (consulta o cambio correcto), 201 (creado), 400 (datos no válidos), 401 (autenticación fallida), 404 (no encontrado), 405 (método no permitido), 409 (conflicto), 413 (cuerpo demasiado grande), 500 (error interno).

## Resumen de servicios

| Servicio | Método | Ruta | Descripción |
|---|---|---|---|
| Registro de usuario | POST | `/api/registro` | Crea una cuenta con usuario y contraseña |
| Inicio de sesión | POST | `/api/login` | Verifica usuario y contraseña |
| Programas académicos | GET | `/api/programas` | Lista los programas disponibles |
| Listar estudiantes | GET | `/api/estudiantes` | Lista todos los estudiantes o los que coinciden con una búsqueda |
| Consultar estudiante | GET | `/api/estudiantes/{id}` | Devuelve un estudiante por su número de identificación |
| Registrar estudiante | POST | `/api/estudiantes` | Crea un estudiante nuevo |
| Actualizar estudiante | PUT | `/api/estudiantes/{id}` | Modifica los datos de un estudiante |
| Eliminar estudiante | DELETE | `/api/estudiantes/{id}` | Elimina un estudiante |

---

## 1. Servicios de autenticación

### 1.1 Registro de usuario

**Propósito:** crear una cuenta nueva para iniciar sesión.

**Solicitud:** `POST /api/registro`

```json
{
  "usuario": "betsy_mendez",
  "contrasena": "clave2026"
}
```

**Validaciones**

- `usuario`: obligatorio, entre 4 y 20 caracteres, solo letras, números y guion bajo. No distingue mayúsculas.
- `contrasena`: obligatoria, entre 8 y 64 caracteres, con al menos una letra y un número.

**Respuestas**

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 201 | Registro exitoso | `{"mensaje":"Registro exitoso."}` |
| 400 | Datos no válidos | `{"error":"Datos no válidos.","detalles":["El usuario debe tener entre 4 y 20 caracteres y solo puede contener letras, números y guion bajo.","La contraseña debe tener al menos 8 caracteres.","La contraseña debe contener al menos una letra y un número."]}` |
| 409 | El usuario ya existe | `{"error":"El usuario ya existe."}` |

**Ejemplo**

```
curl -X POST http://localhost:3000/api/registro -H "Content-Type: application/json" -d '{"usuario":"betsy_mendez","contrasena":"clave2026"}'
```

Respuesta real:

```json
{
  "mensaje": "Registro exitoso."
}
```

### 1.2 Inicio de sesión

**Propósito:** comprobar que el usuario y la contraseña son correctos.

**Solicitud:** `POST /api/login`

```json
{
  "usuario": "betsy_mendez",
  "contrasena": "clave2026"
}
```

**Validaciones:** ambos campos son obligatorios. La verificación se hace contra la contraseña guardada como hash.

**Respuestas**

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 200 | Autenticación satisfactoria | `{"mensaje":"Autenticación satisfactoria."}` |
| 401 | Usuario inexistente o contraseña incorrecta | `{"error":"Error en la autenticación: usuario o contraseña incorrectos."}` |
| 400 | Faltan campos o el cuerpo no es JSON válido | `{"error":"Datos no válidos.","detalles":["La contraseña es obligatoria."]}` |
| 405 | Se usó un método distinto de POST | `{"error":"Método no permitido. Use POST."}` |

Por seguridad, el servicio responde igual cuando el usuario no existe y cuando la contraseña es incorrecta.

---

## 2. Servicio de programas académicos

### 2.1 Listar programas

**Propósito:** entregar la lista de programas que se pueden asignar a un estudiante. El formulario de registro la usa para mostrar las opciones.

**Solicitud:** `GET /api/programas` (no necesita cuerpo).

**Respuesta (200):**

```json
{
  "programas": [
    "Análisis y Desarrollo de Software (ADSO)",
    "Gestión Contable y Financiera",
    "Gestión Empresarial",
    "Sistemas Informáticos",
    "Mercadeo y Negocios Internacionales"
  ]
}
```

---

## 3. Servicios de estudiantes

Un estudiante tiene estos datos:

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | número | Lo asigna el servidor | Identificador único |
| `nombres` | texto | Sí | Nombres y apellidos |
| `documento` | texto | Sí | Número de documento, único |
| `correo` | texto | Sí | Correo electrónico |
| `fechaNacimiento` | fecha | Sí | Formato AAAA-MM-DD |
| `programa` | texto | Sí | Uno de los programas de `/api/programas` |
| `fechaRegistro` | fecha | Lo asigna el servidor | Fecha en que se creó el registro |

**Reglas de validación para crear y actualizar**

- `nombres`: entre 3 y 60 caracteres, solo letras y espacios. Los espacios sobrantes se eliminan.
- `documento`: solo números, entre 6 y 10 dígitos. No puede repetirse entre estudiantes.
- `correo`: formato válido y máximo 80 caracteres.
- `fechaNacimiento`: fecha real con formato AAAA-MM-DD, no futura y no anterior a 1900.
- `programa`: debe estar en la lista de programas académicos.

### 3.1 Listar y buscar estudiantes

**Solicitud:** `GET /api/estudiantes` o `GET /api/estudiantes?buscar=texto`. La búsqueda coincide con parte del nombre o del documento.

**Respuesta (200):**

```json
{
  "total": 2,
  "estudiantes": [
    {
      "id": 1,
      "nombres": "María Fernanda Gómez",
      "documento": "1020304050",
      "correo": "maria@correo.com",
      "fechaNacimiento": "2003-05-14",
      "programa": "Análisis y Desarrollo de Software (ADSO)",
      "fechaRegistro": "2026-11-12"
    },
    {
      "id": 2,
      "nombres": "Juan Carlos Pérez",
      "documento": "1098123456",
      "correo": "juan@correo.com",
      "fechaNacimiento": "2001-11-02",
      "programa": "Sistemas Informáticos",
      "fechaRegistro": "2026-11-12"
    }
  ]
}
```

**Ejemplo de búsqueda** `GET /api/estudiantes?buscar=fernanda`:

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
      "fechaRegistro": "2026-11-12"
    }
  ]
}
```

Si no hay coincidencias, `total` vale 0 y `estudiantes` es una lista vacía.

### 3.2 Consultar un estudiante

**Solicitud:** `GET /api/estudiantes/{id}`

**Respuestas**

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 200 | El estudiante existe | `{"estudiante":{"id":1,"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)","fechaRegistro":"2026-11-12"}}` |
| 404 | No existe un estudiante con ese id | `{"error":"Estudiante no encontrado."}` |
| 400 | El id no es un número entero | `{"error":"El identificador debe ser un número entero."}` |

### 3.3 Registrar un estudiante

**Solicitud:** `POST /api/estudiantes`

```json
{
  "nombres": "María Fernanda Gómez",
  "documento": "1020304050",
  "correo": "maria@correo.com",
  "fechaNacimiento": "2003-05-14",
  "programa": "Análisis y Desarrollo de Software (ADSO)"
}
```

**Respuestas**

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 201 | Registro exitoso | `{"mensaje":"Estudiante registrado correctamente.","estudiante":{"id":1,"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)","fechaRegistro":"2026-11-12"}}` |
| 400 | Algún dato no cumple las validaciones | `{"error":"Datos no válidos.","detalles":["El nombre no puede contener números.","El documento solo puede contener números.","El correo electrónico no tiene un formato válido.","La fecha de nacimiento no puede ser una fecha futura.","Debe indicar un programa académico válido."]}` |
| 409 | El documento ya pertenece a otro estudiante | `{"error":"Ya existe un estudiante registrado con este documento."}` |

**Ejemplo**

```
curl -X POST http://localhost:3000/api/estudiantes -H "Content-Type: application/json" -d '{"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)"}'
```

### 3.4 Actualizar un estudiante

**Solicitud:** `PUT /api/estudiantes/{id}`, con todos los campos del estudiante (igual que en el registro).

```json
{
  "nombres": "María Fernanda Gómez",
  "documento": "1020304050",
  "correo": "maria.gomez@correo.com",
  "fechaNacimiento": "2003-05-14",
  "programa": "Análisis y Desarrollo de Software (ADSO)"
}
```

**Respuestas**

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 200 | Actualización exitosa | `{"mensaje":"Estudiante actualizado correctamente.","estudiante":{"id":1,"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria.gomez@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)","fechaRegistro":"2026-11-12"}}` |
| 400 | Datos no válidos | Igual que en el registro |
| 404 | No existe un estudiante con ese id | `{"error":"Estudiante no encontrado."}` |
| 409 | El documento pertenece a otro estudiante | `{"error":"Ya existe un estudiante registrado con este documento."}` |

El estudiante puede conservar su mismo documento al actualizarse. Solo se rechaza si el documento ya pertenece a otra persona.

### 3.5 Eliminar un estudiante

**Solicitud:** `DELETE /api/estudiantes/{id}` (no necesita cuerpo).

**Respuestas**

| Código | Cuándo ocurre | Respuesta |
|---|---|---|
| 200 | Eliminado correctamente | `{"mensaje":"Estudiante eliminado correctamente."}` |
| 404 | No existe un estudiante con ese id | `{"error":"Estudiante no encontrado."}` |

---

## 4. Errores generales

| Código | Cuándo ocurre | Respuesta de ejemplo |
|---|---|---|
| 404 | La ruta no existe | `{"error":"Ruta no encontrada."}` |
| 405 | Se usa un método no permitido en la ruta | `{"error":"Método no permitido. Use POST."}` |
| 400 | El cuerpo no es JSON válido | `{"error":"El cuerpo de la petición debe ser JSON válido."}` |
| 413 | El cuerpo supera 100 KB | `{"error":"El cuerpo de la petición es demasiado grande."}` |
| 500 | Error inesperado del servidor | `{"error":"Error interno del servidor."}` |

---

## 5. Seguridad y limitaciones

- Las contraseñas no se guardan en texto plano. Se guarda un hash generado con scrypt y una sal aleatoria.
- El inicio de sesión responde igual si el usuario no existe o si la contraseña es incorrecta.
- Los servicios de estudiantes no requieren iniciar sesión en esta versión. Como mejora futura, se podría exigir un token de sesión para protegerlos.
- Las consultas usan parámetros preparados, lo que evita la inyección SQL.
