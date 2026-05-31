# ServiciosEnc

## Desarrollo de un Prototipo de Plataforma Web para la Gestión de Servicios, Agendamiento y Valoración de Profesionales Independientes en Encarnación

**ServiciosEnc** es un prototipo de plataforma web desarrollado como Trabajo Fin de Grado, orientado a facilitar la conexión entre clientes y profesionales independientes en la ciudad de Encarnación, Paraguay.

El sistema permite a los usuarios registrarse, iniciar sesión, buscar profesionales por rubro, visualizar perfiles, enviar solicitudes de servicio, gestionar agendamientos, realizar valoraciones y utilizar mecanismos de reportes y moderación. Además, cuenta con funcionalidades administrativas para la gestión de usuarios, apelaciones, reportes y auditoría del sistema.

El objetivo principal del proyecto es digitalizar y organizar un proceso que normalmente se realiza de forma informal mediante recomendaciones, redes sociales, WhatsApp o contacto presencial, ofreciendo una alternativa más estructurada, accesible y trazable.

---

## Características principales

- Registro e inicio de sesión de usuarios.
- Validación de correo electrónico.
- Recuperación de contraseña.
- Autenticación mediante JWT.
- Gestión de perfil de usuario.
- Creación y edición de perfil profesional.
- Búsqueda de profesionales por rubro.
- Visualización de perfiles profesionales.
- Gestión de horarios y disponibilidad.
- Envío de solicitudes de servicio.
- Aceptación, rechazo y cancelación de solicitudes.
- Valoraciones y comentarios de servicios realizados.
- Sistema de reportes entre usuarios.
- Sistema de banderas de infracción.
- Bloqueo temporal o permanente de usuarios según reglas de negocio.
- Envío de apelaciones por bloqueo.
- Panel administrativo para moderación y auditoría.
- Subida de imágenes mediante Cloudinary.
- Envío de correos mediante Brevo.
- Integración de mapas con Leaflet y OpenStreetMap.

---

## Tecnologías utilizadas

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token
- bcrypt / bcryptjs
- dotenv
- cors
- cookie-parser
- multer
- Cloudinary
- Nodemailer
- Brevo
- Swagger
- Zod
- Morgan
- Nodemon

### Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- React Hook Form
- Zod
- Leaflet
- React Leaflet
- SweetAlert2
- Lucide React
- ESLint

### Herramientas externas

- MongoDB Atlas
- Cloudinary
- Brevo
- Railway
- Git
- GitHub
- Visual Studio Code
- Postman

---

## Requisitos previos

Antes de ejecutar el proyecto, se debe contar con las siguientes herramientas instaladas:

- Node.js v20.19.0 o superior.
- npm.
- Git.
- Una cuenta de MongoDB Atlas.
- Una cuenta de Cloudinary.
- Una cuenta de Brevo.
- Un navegador web actualizado.

> Nota: se recomienda usar Node.js v20.19.0 o superior debido a los requisitos de Vite utilizados en el frontend.

---

## Estructura del proyecto

```txt
proyecto/
├── server/
└── client/
```

- `server/`: contiene el backend del sistema.
- `client/`: contiene el frontend del sistema.

---

## Instalación del proyecto

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

Ingresar a la carpeta del proyecto:

```bash
cd NOMBRE_DEL_PROYECTO
```

---

## Instalación del backend

Ingresar a la carpeta del servidor:

```bash
cd server
```

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` dentro de la carpeta `server/`.

Ejemplo:

```env
PORT=8000

MONGODB_URI=
JWT_SECRET=

MAX_LOGIN_ATTEMPTS=5
MAX_VERIFICATION_ATTEMPTS=5
LOCK_TIME=900000

ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NOMBRE=
ADMIN_APELLIDO=

SMTP_USER=
BREVO_API_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CLIENTE_URL=http://localhost:5000
NODE_ENV=development
```

### Descripción de variables del backend

| Variable | Descripción |
|---|---|
| `PORT` | Puerto donde se ejecuta el backend. En local se utiliza `8000`. |
| `MONGODB_URI` | Cadena de conexión de MongoDB Atlas. |
| `JWT_SECRET` | Clave secreta utilizada para firmar los tokens JWT. |
| `MAX_LOGIN_ATTEMPTS` | Cantidad máxima de intentos fallidos de inicio de sesión. |
| `MAX_VERIFICATION_ATTEMPTS` | Cantidad máxima de intentos de verificación permitidos. |
| `LOCK_TIME` | Tiempo de bloqueo temporal en milisegundos. `900000` equivale a 15 minutos. |
| `ADMIN_EMAIL` | Correo del administrador inicial. |
| `ADMIN_PASSWORD` | Contraseña del administrador inicial. |
| `ADMIN_NOMBRE` | Nombre del administrador inicial. |
| `ADMIN_APELLIDO` | Apellido del administrador inicial. |
| `SMTP_USER` | Usuario SMTP utilizado para el envío de correos. |
| `BREVO_API_KEY` | Clave API de Brevo. |
| `CLOUDINARY_CLOUD_NAME` | Nombre del cloud de Cloudinary. |
| `CLOUDINARY_API_KEY` | API Key de Cloudinary. |
| `CLOUDINARY_API_SECRET` | API Secret de Cloudinary. |
| `CLIENTE_URL` | URL del frontend permitida para conexión con el backend. |
| `NODE_ENV` | Entorno de ejecución. En local puede ser `development`; en producción, `production`. |

> El administrador inicial se crea automáticamente al iniciar el servidor si todavía no existe un usuario administrador registrado.

---

## Ejecución del backend

Para ejecutar el backend en modo desarrollo:

```bash
npm run dev
```

Para ejecutar el backend en modo normal:

```bash
npm start
```

El backend quedará disponible en:

```txt
http://localhost:8000
```

---

## Instalación del frontend

Desde la raíz del proyecto, ingresar a la carpeta del cliente:

```bash
cd client
```

Si estás dentro de `server/`, podés usar:

```bash
cd ../client
```

Instalar las dependencias:

```bash
npm install
```

---

## Variables de entorno del frontend

En entorno local, el frontend no requiere archivo `.env`, ya que utiliza un proxy configurado en Vite.

El archivo `vite.config.js` define que el frontend se ejecuta en el puerto `5000` y redirige las peticiones realizadas a `/api` hacia el backend local en `http://localhost:8000`.

Ejemplo de configuración local:

```js
server: {
  port: 5000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
      secure: false,
    },
  },
}
```

Para producción en Railway, el frontend utiliza la variable:

```env
VITE_API_URL=
```

Ejemplo:

```env
VITE_API_URL=https://URL_DEL_BACKEND.up.railway.app
```

No se debe agregar `/api` al final, ya que el archivo de configuración de Axios lo agrega automáticamente.

---

## Ejecución del frontend

Para ejecutar el frontend en modo desarrollo:

```bash
npm run dev
```

El frontend quedará disponible en:

```txt
http://localhost:5000
```

Rutas principales para verificar el funcionamiento:

```txt
http://localhost:5000
http://localhost:5000/login
http://localhost:5000/registro
```

---

## Ejecución completa del proyecto en local

Para ejecutar correctamente el sistema, se deben abrir dos terminales.

### Terminal 1: backend

```bash
cd server
npm run dev
```

### Terminal 2: frontend

```bash
cd client
npm run dev
```

Luego ingresar desde el navegador a:

```txt
http://localhost:5000
```

---

## Comandos disponibles

### Backend

| Comando | Descripción |
|---|---|
| `npm run dev` | Ejecuta el servidor en modo desarrollo con Nodemon. |
| `npm start` | Ejecuta el servidor con Node.js. |

### Frontend

| Comando | Descripción |
|---|---|
| `npm run dev` | Ejecuta el frontend en modo desarrollo con Vite. |

---

## Despliegue en Railway

El proyecto puede desplegarse en Railway separando backend y frontend como servicios independientes.

### Variables de entorno del backend en Railway

```env
PORT=8000
MONGODB_URI=
JWT_SECRET=

MAX_LOGIN_ATTEMPTS=5
MAX_VERIFICATION_ATTEMPTS=5
LOCK_TIME=900000

ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_NOMBRE=
ADMIN_APELLIDO=

SMTP_USER=
BREVO_API_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CLIENTE_URL=
NODE_ENV=production
```

En `CLIENTE_URL` se debe colocar la URL pública del frontend desplegado.

Ejemplo:

```env
CLIENTE_URL=https://serviciosenc.up.railway.app
```

### Variables de entorno del frontend en Railway

```env
VITE_API_URL=
```

Ejemplo:

```env
VITE_API_URL=https://serviciosenc-backend.up.railway.app
```

---

## Recomendaciones importantes

- No subir archivos `.env` al repositorio.
- Verificar que `.env` esté incluido en `.gitignore`.
- Usar contraseñas seguras para el administrador inicial.
- No compartir públicamente las claves de MongoDB Atlas, Cloudinary, Brevo ni JWT.
- Confirmar que MongoDB Atlas permita conexiones desde Railway o desde la IP correspondiente.
- Ejecutar primero el backend antes de abrir el frontend.
- Verificar que el backend esté corriendo en el puerto `8000` antes de probar el frontend.
- En producción, confirmar que `CLIENTE_URL` y `VITE_API_URL` apunten a las URLs públicas correctas.

---

## Pruebas básicas de funcionamiento

Luego de ejecutar el sistema, se recomienda verificar:

1. Que el frontend cargue correctamente en `http://localhost:5000`.
2. Que el registro de usuario funcione.
3. Que el inicio de sesión funcione.
4. Que se envíen correos mediante Brevo.
5. Que se pueda crear un perfil profesional.
6. Que se puedan subir imágenes mediante Cloudinary.
7. Que se puedan buscar profesionales.
8. Que se puedan crear solicitudes de servicio.
9. Que el administrador inicial se cree automáticamente.
10. Que el panel administrativo permita revisar usuarios, reportes y apelaciones.

---

## Posibles problemas y soluciones

### Error por versión de Node.js

Si aparece un error relacionado con la versión de Node.js, se debe verificar la versión instalada:

```bash
node -v
```

Se recomienda usar Node.js v20.19.0 o superior.

### El frontend no conecta con el backend

Verificar que el backend esté corriendo en:

```txt
http://localhost:8000
```

También revisar que el proxy de Vite esté configurado para redirigir `/api` hacia `http://localhost:8000`.

### No se envían correos

Revisar las variables:

```env
SMTP_USER=
BREVO_API_KEY=
```

También confirmar que la cuenta de Brevo esté activa y correctamente configurada.

### No se suben imágenes

Revisar las variables de Cloudinary:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### No conecta con MongoDB Atlas

Verificar:

- Que `MONGODB_URI` sea correcta.
- Que el usuario y contraseña de MongoDB Atlas sean válidos.
- Que la IP esté permitida en la configuración de Network Access de MongoDB Atlas.
- Que la base de datos no esté pausada.

---

## Seguridad

Este proyecto utiliza autenticación basada en JWT y cifrado de contraseñas con bcrypt/bcryptjs. Las rutas protegidas requieren autenticación, y el sistema aplica reglas de negocio para limitar intentos de login, intentos de verificación y bloqueos temporales.

Además, el sistema utiliza variables de entorno para proteger credenciales sensibles, como conexión a MongoDB Atlas, claves de Cloudinary, Brevo y JWT.

---

## Autor

Thiago Daniel Gutiérrez Cabrera

Licenciatura en Análisis de Sistemas Informáticos  
Universidad Autónoma de Encarnación  
Encarnación, Paraguay

---

## Estado del proyecto

Proyecto desarrollado como prototipo académico para Trabajo Fin de Grado.

El sistema se encuentra orientado a demostrar la viabilidad técnica de una plataforma web para la gestión de servicios, agendamiento y valoración de profesionales independientes en Encarnación.
