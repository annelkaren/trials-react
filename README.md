# SECGJ — Sistema Electrónico de Control y Gestión Judicial

Frontend del sistema de gestión judicial. SPA construida con React 19 + Vite + MUI v7/v8, integrada con autenticación Keycloak y la API REST del backend en Java.

---

## Requisitos previos

| Herramienta | Versión mínima | Verificar |
|---|---|---|
| Node.js | 18.x o superior | `node --version` |
| Yarn | 1.22.x | `yarn --version` |
| Keycloak | En ejecución (local o remoto) | — |
| Backend (trials-service) | En ejecución | — |

Descarga Node.js desde https://nodejs.org/en/download/prebuilt-installer

---

## Instalación

```bash
# 1. Clonar el repositorio y entrar al directorio
cd trials-react

# 2. Instalar dependencias
yarn install
```

---

## Variables de entorno

El proyecto usa Vite para gestión de entornos. Copia el archivo base y ajusta los valores:

```bash
cp .env .env.local
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `REACT_APP_KEYCLOAK_API_URL` | URL base de Keycloak | `http://localhost:8080` |
| `REACT_APP_TRIALS_API_URL` | URL base de la API REST | `http://localhost:8888/rest` |
| `REACT_APP_TINYMCE_API_KEY` | API Key de TinyMCE | `xxxxxxxxx` |
| `REACT_APP_API_KEY_GOOGLE_MAPS` | API Key de Google Maps | `AIzaSy...` |
| `REACT_APP_GOOGLE_MAP_ID` | Map ID de Google Cloud Console | `xxxxxxxxx` |
| `REACT_APP_NAME` | Nombre del sistema | `SECGJ` |
| `REACT_APP_DESCRIP` | Descripción del sistema | `Sistema Electrónico...` |

### Entornos disponibles

| Archivo | Uso |
|---|---|
| `.env` | Local por defecto |
| `.env.alpha` | Ambiente alpha |
| `.env.beta` | Ambiente beta |
| `.env.staging` | Pre-producción |

Para builds con un entorno específico:

```bash
vite build --mode staging
vite build --mode alpha
vite build --mode beta
```

---

## Ejecución

```bash
# Desarrollo (con hot reload)
yarn dev

# Build de producción
yarn build

# Preview del build de producción local
yarn preview
```

La aplicación levanta en **http://localhost:5173** (Vite).

> Si el backend está configurado para `localhost:3000`, actualiza el `Web Origins` en Keycloak → Clientes → trials-ui → Access Settings, agregando `http://localhost:5173`.

---

## Autenticación

El sistema usa **Keycloak** como proveedor de identidad. La integración está implementada de forma nativa en `src/api/keycloakConf.jsx` usando `keycloak-js` directamente.

- Realm: `trials-realm`
- Client ID: `trials-ui`
- Flujo: `login-required` (redirige al login de Keycloak si no hay sesión)
- Renovación de token: automática cada 30 segundos
- Rol bloqueado: `LITIGANTE` (redirigido al logout inmediatamente)

---

## Estructura del proyecto

```
src/
├── api/
│   ├── keycloakConf.jsx       # Proveedor de autenticación Keycloak
│   ├── axiosConfig.js         # Instancia Axios con interceptores de auth y spinner
│   └── AuthBridge.jsx         # Puente entre Keycloak context y Axios
├── components/
│   ├── Calendario/            # Calendario custom (audiencias, agendas)
│   ├── Header/                # Barra superior con perfil y tema
│   ├── Menu/                  # Menú lateral dinámico por roles
│   ├── Table/                 # DataGrid con filtros personalizados
│   ├── Modal/                 # Modales base reutilizables
│   ├── MapaGoogle/            # Componente de mapa con geocodificación
│   ├── ErrorBoundary/         # Error boundary global
│   └── ...
├── pages/
│   ├── Bandejas/              # Módulos operativos del flujo judicial
│   │   ├── Entrada/           # Recepción de documentos
│   │   ├── Asignado/          # Expedientes asignados al juzgado
│   │   ├── Audiencias/        # Gestión de audiencias
│   │   ├── Notificacion/      # Notificaciones judiciales
│   │   ├── Salida/            # Envío de documentos
│   │   ├── Envios/            # Control de envíos
│   │   ├── Recepcion/         # Bandeja de recepción
│   │   ├── Devueltos/         # Documentos devueltos
│   │   ├── ArchivoJudicial/   # Gestión de archivo
│   │   ├── Impresiones/       # Generación e impresión de documentos
│   │   ├── ListaEstrados/     # Lista de estrados
│   │   ├── Prorrogas/         # Gestión de prórrogas
│   │   └── ...
│   ├── Registro/              # Alta de expedientes y promociones
│   │   ├── Demanda/           # Registro de demandas (civil, familiar, penal)
│   │   ├── Amparo/            # Registro de amparos
│   │   ├── Apelacion/         # Registro de apelaciones
│   │   ├── Exhorto/           # Registro de exhortos
│   │   ├── Promocion/         # Registro de promociones
│   │   ├── Oficios/           # Registro y digitalización de oficios
│   │   ├── Sentencia/         # Registro de sentencias
│   │   └── ...
│   ├── Catalogos/             # Administración de catálogos del sistema
│   │   ├── Juzgados/
│   │   ├── Salas/
│   │   ├── Personas/
│   │   ├── Instituciones/
│   │   ├── Materias/
│   │   ├── Sedes/
│   │   └── ...
│   ├── LibroGobierno/         # Buscador del libro de gobierno
│   ├── Estadistica/           # Estadísticas judiciales
│   └── Transferencia/         # Transferencia de expedientes
├── hooks/
│   └── SnackbarProvider/      # Hook global de notificaciones (useSnackbar)
├── layouts/
│   ├── Layout.jsx             # Layout principal con Header + Menu
│   └── FormExpedienteJuzgado/ # Layout de formularios de expediente
├── shared/
│   ├── ThemeContext.jsx        # Proveedor de tema dark/light
│   ├── services/              # Servicios de API por dominio
│   ├── constants/             # Constantes del sistema
│   └── utils/                 # Utilidades compartidas
└── assets/
    └── Glosario.js            # Textos y etiquetas del sistema
```

---

## Stack tecnológico

| Categoría | Tecnología | Versión |
|---|---|---|
| Runtime | React | 19.2.5 |
| Build tool | Vite | 8.x |
| UI Framework | MUI Material | v7 |
| Data Grid | MUI X DataGrid | v8 |
| Date Pickers | MUI X DatePickers | v8 |
| Routing | React Router DOM | v7 |
| HTTP Client | Axios | v1 |
| Fechas | Day.js | v1 |
| Auth | Keycloak JS | v25 |
| Editor de texto | TinyMCE React | v6 + TinyMCE v8 |
| Mapas | @vis.gl/react-google-maps | v1 |
| Estilos | Emotion (React + Styled) | v11 |

---

## Configuración de Keycloak

Para que el sistema funcione correctamente asegúrate de tener configurado en Keycloak:

1. **Realm:** `trials-realm`
2. **Cliente:** `trials-ui`
   - Access Type: `public`
   - Valid Redirect URIs: `http://localhost:5173/*`
   - Web Origins: `http://localhost:5173`
3. **Roles de realm** al menos: los roles de acceso que consuma el backend
4. **Rol `LITIGANTE`** bloqueado — los usuarios con este rol son redirigidos al logout automáticamente

---

## Documentación adicional

| Documento | Descripción |
|---|---|
| [docs/MODERNIZACION_STACK.md](docs/MODERNIZACION_STACK.md) | Comparativa legacy vs actual, justificaciones técnicas de cada cambio |
| [docs/REACT19_MIGRATION.md](docs/REACT19_MIGRATION.md) | Detalle de la migración a React 19 y cambios de código aplicados |
