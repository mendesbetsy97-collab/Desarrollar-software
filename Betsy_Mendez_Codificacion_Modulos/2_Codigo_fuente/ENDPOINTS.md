# Endpoints de las API del proyecto

**Sistema de Gestión Académica: evidencia GA7-220501096-AA5-EV04**

- **URL base:** `http://localhost:3000` (con `npm start` desde la carpeta `proyecto`)
- **Formato:** JSON. Las peticiones con cuerpo envían `Content-Type: application/json`.

## Resumen

| Servicio | Método | Endpoint | Descripción |
|---|---|---|---|
| Registro de usuario | POST | `/api/registro` | Crea un usuario con usuario y contraseña |
| Inicio de sesión | POST | `/api/login` | Verifica usuario y contraseña |
| Listar programas | GET | `/api/programas` | Lista los programas académicos disponibles |
| Listar y buscar estudiantes | GET | `/api/estudiantes` | Lista todos, o filtra con `?buscar=texto` (nombre o documento) |
| Registrar estudiante | POST | `/api/estudiantes` | Crea un estudiante |
| Consultar estudiante | GET | `/api/estudiantes/{id}` | Devuelve un estudiante |
| Actualizar estudiante | PUT | `/api/estudiantes/{id}` | Modifica los datos de un estudiante |
| Eliminar estudiante | DELETE | `/api/estudiantes/{id}` | Elimina un estudiante |

## Ejemplos

**POST /api/registro** (solicitud `{"usuario": "betsy_mendez", "contrasena": "clave2026"}`)
- 201: `{"mensaje":"Registro exitoso."}`

**POST /api/login**
- 200: `{"mensaje":"Autenticación satisfactoria."}`
- 401: `{"error":"Error en la autenticación: usuario o contraseña incorrectos."}`

**GET /api/programas**
- 200: `{"programas":["Análisis y Desarrollo de Software (ADSO)","Gestión Contable y Financiera","Gestión Empresarial","Sistemas Informáticos","Mercadeo y Negocios Internacionales"]}`

**POST /api/estudiantes** (solicitud con `nombres`, `documento`, `correo`, `fechaNacimiento` y `programa`)
- 201: `{"mensaje":"Estudiante registrado correctamente.","estudiante":{"id":1,"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)","fechaRegistro":"2026-11-12"}}`
- 409 (documento repetido): `{"error":"Ya existe un estudiante registrado con este documento."}`
- 400 (datos inválidos): `{"error":"Datos no válidos.","detalles":["El nombre no puede contener números.","El documento solo puede contener números.","La fecha de nacimiento no puede ser una fecha futura."]}`

**GET /api/estudiantes?buscar=fernanda**
- 200: `{"total":1}` seguido de la lista `estudiantes`

**PUT /api/estudiantes/{id}** (se envían todos los campos del estudiante)
- 200: `{"mensaje":"Estudiante actualizado correctamente.","estudiante":{"id":1,"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria.gomez@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)","fechaRegistro":"2026-11-12"}}`

**DELETE /api/estudiantes/{id}**
- 200: `{"mensaje":"Estudiante eliminado correctamente."}`

**GET /api/estudiantes/{id}** después de eliminarlo
- 404: `{"error":"Estudiante no encontrado."}`

Las validaciones de cada campo y los demás códigos de respuesta están en `DOCUMENTACION_SERVICIOS.md`.

---

## Programas académicos por id (versión 2.0.0)

Los programas se guardan en la base de datos. Estos endpoints permiten consultarlos, cambiar su nombre y eliminarlos.

| Método | Endpoint | Descripción | Respuestas |
|---|---|---|---|
| GET | `/api/programas/{id}` | Consulta un programa | 200, 400, 404 |
| PUT | `/api/programas/{id}` | Cambia el nombre del programa (y el de sus estudiantes) | 200, 400, 404, 409 |
| DELETE | `/api/programas/{id}` | Elimina un programa sin estudiantes asignados | 200, 404, 409 |

- **GET /api/programas/1**: 200 `{"programa":{"id":1,"nombre":"Análisis y Desarrollo de Software (ADSO)"}}`
- **PUT /api/programas/1**: solicitud `{"nombre":"ADSO Renombrado"}`. 200 `{"mensaje":"Programa actualizado correctamente.","programa":{"id":1,"nombre":"ADSO Renombrado"}}`
- **DELETE /api/programas/1** con estudiantes asignados: 409 `{"error":"No se puede eliminar el programa porque tiene estudiantes asignados."}`
- **GET /api/programas** sigue devolviendo la lista de nombres: `{"programas":["Análisis y Desarrollo de Software (ADSO)", "..."]}`.
