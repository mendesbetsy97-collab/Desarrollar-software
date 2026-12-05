# Sistema de Gestión Académica

Sistema web para que el coordinador académico administre los datos de los estudiantes y de los programas académicos. El propósito, el alcance y los criterios de éxito están en [docs/PROPOSITO.pdf](docs/PROPOSITO.pdf).

## Qué incluye

- **Backend (`backend/`):** API REST con **Node.js + Express**, organizada en **rutas, controladores, middlewares y repositorios**. Autenticación con contraseñas cifradas (scrypt) y **token JWT**. Datos en SQLite.
- **Frontend (`frontend/`):** aplicación **React** (Vite + React Router) con componentes reutilizables y varias vistas: inicio de sesión, registro, inicio, listado de estudiantes, formulario de estudiante y programas.
- **Pruebas:** 67 pruebas automáticas del backend y una colección de Postman.

## Requisitos

- Node.js 22.13 o superior (`node -v`).
- npm (viene con Node.js).

## Estructura del proyecto

```
Sistema-Gestion-Academica/
├── package.json                  Scripts generales (instala y ejecuta backend y frontend)
├── docs/                         Documentación (propósito, endpoints, servicios, SQL)
├── backend/
│   ├── .env.example              Variables de entorno de ejemplo
│   ├── src/
│   │   ├── index.js              Arranca el servidor
│   │   ├── app.js                Configura Express: middlewares globales, rutas y errores
│   │   ├── config/               Variables de entorno y conexión a la base de datos
│   │   ├── rutas/                Asocian cada URL y método con middlewares y controlador
│   │   │   ├── index.js            Agrupa /api/auth, /api/programas y /api/estudiantes
│   │   │   ├── autenticacion.rutas.js
│   │   │   ├── programas.rutas.js
│   │   │   └── estudiantes.rutas.js
│   │   ├── controladores/        Reglas de negocio y respuesta de cada servicio
│   │   ├── middlewares/          Procesan la petición antes o después del controlador
│   │   │   ├── autenticacion.js    Verifica el token JWT (rutas protegidas)
│   │   │   ├── validaciones.js     Valida el id y el cuerpo de la petición
│   │   │   ├── recursos.js         Busca el estudiante/programa y responde 404 si no existe
│   │   │   ├── registrarPeticiones.js  Registro en consola de cada petición
│   │   │   └── errores.js          405, 404 y manejador central de errores
│   │   ├── repositorios/         Consultas SQL de cada tabla
│   │   └── utils/                Validaciones, seguridad (hash y JWT) y errores HTTP
│   └── tests/                    Pruebas automáticas y colección de Postman
└── frontend/
    ├── index.html                Página base donde se monta React
    ├── vite.config.js            Servidor de desarrollo y proxy hacia la API
    └── src/
        ├── main.jsx              Punto de entrada de React
        ├── App.jsx               Rutas de las vistas
        ├── context/              Contexto de sesión (usuario y token)
        ├── services/             Comunicación con la API (fetch)
        ├── components/           Componentes reutilizables (Encabezado, Tabla, Formularios…)
        ├── pages/                Vistas: Login, Registro, Inicio, Estudiantes, Programas…
        └── estilos/              Hoja de estilos
```

## Cómo ejecutar

> En Windows, si PowerShell bloquea `npm`, usa `npm.cmd` en lugar de `npm`.

1. Abre la terminal en la carpeta del proyecto (donde está este README).
2. Instala las dependencias de backend y frontend (una sola vez):
   ```
   npm install
   ```
3. (Opcional) Copia `backend/.env.example` como `backend/.env` y cambia `JWT_SECRETO`.

### Modo desarrollo (recomendado para trabajar)

```
npm run dev
```

Inicia la API en `http://localhost:3000` y React en `http://localhost:5173`. Abre **http://localhost:5173**. Los cambios en el código se recargan solos.

### Modo producción (un solo servidor)

```
npm run build
npm start
```

`build` compila React en `frontend/dist` y `start` levanta Express, que entrega la aplicación y la API en **http://localhost:3000**.

## Vistas del frontend

| Ruta | Vista | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | Pública |
| `/registro` | Crear cuenta | Pública |
| `/` | Inicio con totales y accesos rápidos | Con sesión |
| `/estudiantes` | Listado, búsqueda y eliminación de estudiantes | Con sesión |
| `/estudiantes/nuevo` | Registrar estudiante | Con sesión |
| `/estudiantes/:id/editar` | Editar estudiante | Con sesión |
| `/programas` | Crear, renombrar y eliminar programas | Con sesión |

## API

Resumen de endpoints en [docs/ENDPOINTS.md](docs/ENDPOINTS.md) y detalle de validaciones, middlewares y respuestas en [docs/DOCUMENTACION_SERVICIOS.md](docs/DOCUMENTACION_SERVICIOS.md).

## Pruebas

```
npm test
```

Ejecuta 67 pruebas: 11 unitarias, 21 de autenticación y middlewares (token, JSON inválido, 405, 404, 413, CORS, persistencia), 24 de estudiantes y 11 de programas.

Para probar con Postman:

1. Detén el servicio y borra `backend/data/academico.db` para empezar con la base de datos vacía.
2. Ejecuta `npm start`.
3. Importa `backend/tests/postman/Sistema_Academico.postman_collection.json` y ejecuta **Run collection**. La petición de login guarda el token automáticamente en la variable `{{token}}`.

## Base de datos

SQLite con tres tablas: `usuarios`, `programas` y `estudiantes` (estructura en `docs/estructura_base_datos.sql`). El archivo `backend/data/academico.db` se crea solo al iniciar y no se sube al repositorio.
