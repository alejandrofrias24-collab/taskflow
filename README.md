# TaskFlow

[![CI](https://github.com/alejandrofrias24-collab/taskflow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/alejandrofrias24-collab/taskflow/actions/workflows/ci.yml)
[![CD](https://github.com/alejandrofrias24-collab/taskflow/actions/workflows/cd.yml/badge.svg?branch=main)](https://github.com/alejandrofrias24-collab/taskflow/actions/workflows/cd.yml)

TaskFlow es una aplicación React con API Node.js. Los usuarios se guardan en
Azure SQL Database; proyectos, tareas y notificaciones se guardan en MongoDB.

## Requisitos previos

- Docker Desktop con Docker Compose.
- Una base Azure SQL Database ya creada y accesible desde la máquina donde corre la API.
- Git, si vas a clonar el repositorio.
- Node.js 22 y npm, si vas a ejecutar las comprobaciones localmente.

## Configurar Azure SQL Database

1. Crea la base de datos `taskflow` en Azure antes de iniciar la API. La aplicación no crea bases de datos ni se conecta a `master`.
2. Copia `.env.example` como `.env` en la raíz y define el nombre exacto del servidor (`<servidor>.database.windows.net`), la base, el usuario SQL y su contraseña.
3. En Azure Portal, abre el servidor SQL, entra en **Networking** y agrega la IP pública desde la que te conectarás. Para Render, permite las IP de salida que correspondan a tu servicio. No habilites el acceso de todos los servicios de Azure como sustituto de una regla específica.
4. Mantén el `.env` fuera de Git. `.gitignore` ya lo excluye.

La conexión usa TLS y valida el certificado del servidor. El usuario SQL debe tener acceso a la base y permisos para crear las tablas de TaskFlow al inicializar el esquema.

## Ejecutar con Docker

1. Copia `.env.example` como `.env` en la raíz del proyecto y completa sus valores.
2. Construye e inicia el stack:

       docker compose up -d --build

3. Abre http://localhost:8080.

La API está disponible en http://localhost:3000. MongoDB se ejecuta dentro de Compose; Azure SQL es externo y se conecta con las variables `SQL_*` del `.env`. El frontend envía solicitudes a `/api` y Nginx las reenvía a la API.

## Pipeline CI/CD

- En cada pull request hacia `main`, CI instala las dependencias de API y web,
  ejecuta lint y pruebas, compila el frontend y, después de que los trabajos
  `api` y `web` pasen, ejecuta `docker compose build`.
- Al hacer push o merge a `main`, CD construye y publica las imágenes en GitHub
  Container Registry (GHCR): `ghcr.io/alejandrofrias24-collab/taskflow-api` y
  `ghcr.io/alejandrofrias24-collab/taskflow-web`. Cada publicación de `main`
  recibe las etiquetas `sha-<commit>` y `latest`.
- Al publicar una etiqueta Git como `v1.0.0`, CD publica también `1.0.0` y `1.0`.
- El login a GHCR usa el `GITHUB_TOKEN` automático de GitHub Actions. No se guarda
  un token personal en el repositorio.
- Configura `VITE_API_URL` en **Settings → Secrets and variables → Actions → Variables**.
  Para esta aplicación, `/api` permite que Nginx reenvíe las solicitudes a la API.
- Protege `main` con una regla que exija pull request, los checks `api`, `web` y
  `docker`, y bloquee force push. La protección se configura en GitHub, no en
  este repositorio de archivos.

Comprobaciones locales desde cada carpeta:

    npm ci
    npm run lint
    npm test

En `frontend/`, también puedes ejecutar `npm run build`.

## URLs y puertos

- Frontend: http://localhost:8080
- API: http://localhost:3000
- MongoDB: `mongo:27017` dentro de la red de Compose.
- Azure SQL Database: `<servidor>.database.windows.net:1433`, según `SQL_SERVER`.

## Logs y detener

    docker compose logs -f
    docker compose down

`docker compose down` conserva los datos del volumen de MongoDB. Azure SQL es externo a Compose y no se borra al detener los contenedores.

## Borrar los datos persistentes de MongoDB

Este comando elimina los datos locales de MongoDB:

    docker compose down -v

## Servicios de datos

- Azure SQL Database: usuarios y autenticación.
- MongoDB: tareas, proyectos y notificaciones.
