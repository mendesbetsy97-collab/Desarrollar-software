# Sistema de Gestión Académica: servicios web

Proyecto de la evidencia GA7-220501096-AA5-EV03 (diseño y desarrollo de servicios web: proyecto).

## Qué hace

El servicio web ofrece:

- **Autenticación:** registro de usuarios e inicio de sesión.
- **Programas académicos:** lista de programas disponibles.
- **Estudiantes:** registrar, consultar, buscar, actualizar y eliminar estudiantes, con validaciones.

La documentación completa de cada servicio, con sus solicitudes, validaciones y respuestas, está en **DOCUMENTACION_SERVICIOS.md**.

## Requisitos

- Node.js versión 22.13 o superior. Para revisar la versión, ejecutar `node -v`.
- No hay librerías externas que instalar.

## Cómo ejecutarlo

Desde la carpeta `proyecto`:

```
npm start
```

El servicio queda activo en `http://localhost:3000`. Los datos se guardan en `data/usuarios.db`.

## Cómo ejecutar las pruebas

```
npm test
```

Se ejecutan 45 pruebas automáticas (autenticación, programas, estudiantes y persistencia).

## Pruebas con Postman

La carpeta `postman` contiene la colección `Sistema_Academico.postman_collection.json`, con 11 pruebas que cubren los 8 servicios del proyecto.

1. Iniciar el servicio con `npm start`.
2. Borrar el archivo `data/usuarios.db` para empezar con la base de datos vacía.
3. En Postman, importar `postman/Sistema_Academico.postman_collection.json` y ejecutar **Run collection**.

## Base de datos

SQLite, con dos tablas:

- `usuarios`: nombre de usuario, sal y hash de la contraseña, fecha de registro.
- `estudiantes`: id, nombres, documento (único), correo, fecha de nacimiento, programa y fecha de registro.

Para empezar con una base de datos vacía, detener el servicio y borrar `data/usuarios.db`.

## Estructura del proyecto

```
proyecto/
├── src/
│   ├── index.js          Inicia el servidor
│   ├── servidor.js       Rutas y respuestas HTTP de todos los servicios
│   ├── baseDatos.js      Apertura de SQLite y creación de tablas
│   ├── usuarios.js       Repositorio de usuarios
│   ├── estudiantes.js    Repositorio de estudiantes
│   ├── validaciones.js   Reglas de validación
│   ├── seguridad.js      Hash y verificación de contraseñas
│   └── programas.js      Lista de programas académicos
├── tests/
│   ├── api.test.js           Pruebas de autenticación
│   └── estudiantes.test.js   Pruebas de estudiantes, programas y persistencia
├── postman/                  Colección de Postman (11 pruebas)
├── DOCUMENTACION_SERVICIOS.md
├── ENDPOINTS.md
└── package.json
```
