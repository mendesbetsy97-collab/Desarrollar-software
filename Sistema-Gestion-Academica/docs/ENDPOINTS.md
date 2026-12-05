# Endpoints de la API

**Sistema de Gestión Académica: versión 3.0.0**

- **URL base:** `http://localhost:3000`
- **Formato:** JSON (`Content-Type: application/json`).
- **Rutas protegidas:** enviar `Authorization: Bearer <token>` (el token se obtiene en `/api/auth/login`).

| Módulo | Método | Endpoint | Token | Descripción |
|---|---|---|---|---|
| Autenticación | POST | `/api/auth/registro` | No | Crea un usuario |
| Autenticación | POST | `/api/auth/login` | No | Verifica usuario y contraseña y entrega el token |
| Autenticación | GET | `/api/auth/perfil` | Sí | Devuelve el usuario de la sesión |
| Programas | GET | `/api/programas` | Sí | Lista los programas (id y nombre) |
| Programas | POST | `/api/programas` | Sí | Crea un programa |
| Programas | GET | `/api/programas/{id}` | Sí | Consulta un programa |
| Programas | PUT | `/api/programas/{id}` | Sí | Cambia el nombre (y el de sus estudiantes) |
| Programas | DELETE | `/api/programas/{id}` | Sí | Elimina un programa sin estudiantes |
| Estudiantes | GET | `/api/estudiantes?buscar=texto` | Sí | Lista o busca por nombre o documento |
| Estudiantes | POST | `/api/estudiantes` | Sí | Registra un estudiante |
| Estudiantes | GET | `/api/estudiantes/{id}` | Sí | Consulta un estudiante |
| Estudiantes | PUT | `/api/estudiantes/{id}` | Sí | Actualiza un estudiante |
| Estudiantes | DELETE | `/api/estudiantes/{id}` | Sí | Elimina un estudiante |

## Ejemplos

**POST /api/auth/login** `{"usuario":"betsy_mendez","contrasena":"clave2026"}`
- 200: `{"mensaje":"Autenticación satisfactoria.","usuario":"betsy_mendez","token":"eyJhbGciOi..."}`
- 401: `{"error":"Error en la autenticación: usuario o contraseña incorrectos."}`

**GET /api/estudiantes** sin token
- 401: `{"error":"Debe iniciar sesión para acceder a este recurso."}`

**POST /api/estudiantes** (con token)
- 201: `{"mensaje":"Estudiante registrado correctamente.","estudiante":{"id":1,"nombres":"María Fernanda Gómez","documento":"1020304050","correo":"maria@correo.com","fechaNacimiento":"2003-05-14","programa":"Análisis y Desarrollo de Software (ADSO)","fechaRegistro":"2026-12-04"}}`
- 409: `{"error":"Ya existe un estudiante registrado con este documento."}`

**DELETE /api/programas/1** con estudiantes asignados
- 409: `{"error":"No se puede eliminar el programa porque tiene estudiantes asignados."}`

El detalle de validaciones y códigos de respuesta está en `DOCUMENTACION_SERVICIOS.md`.
