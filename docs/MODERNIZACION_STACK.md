# Modernización del Stack — trials-ui (SECGJ)

**Fecha:** 2026-04-17  
**Versión legacy:** 0.13.12 (CRA + React 18 + MUI v5)  
**Versión actual:** 0.13.12 (Vite + React 19 + MUI v7/v8)

---

## Contexto

Este documento registra todas las decisiones técnicas tomadas durante la modernización del frontend del **Sistema Electrónico de Control y Gestión Judicial (SECGJ)**. Cada cambio incluye su justificación, comparativa y beneficios obtenidos.

---

## 1. Herramienta de build: CRA → Vite

### Estado anterior
```json
"react-scripts": "5.0.1",
"scripts": {
  "start": "react-scripts start",
  "build": "react-scripts build"
}
```

### Estado actual
```json
"vite": "^8.0.8",
"@vitejs/plugin-react": "^6.0.1",
"scripts": {
  "dev": "vite --force",
  "build": "vite build"
}
```

### Justificación

Create React App (CRA) fue **oficialmente deprecado** por el equipo de React en 2023. El repositorio dejó de recibir mantenimiento activo y su dependencia de Webpack hace que los tiempos de arranque y compilación sean significativamente más lentos que las alternativas modernas.

Vite fue la herramienta recomendada por el propio equipo de React como sustituto para SPAs, y es el estándar de facto en el ecosistema desde 2023.

### Comparativa

| Métrica | CRA (Webpack) | Vite (Rolldown) |
|---|---|---|
| Cold start (dev) | ~15-30 segundos | < 1 segundo |
| HMR (hot reload) | Lento, full bundle | Instantáneo, por módulo |
| Build producción | ~60-90 segundos | ~8 segundos |
| Módulos transformados | Bundled | 12,816 ES modules nativos |
| Mantenimiento activo | Abandonado | Activo, respaldado por Vue/Vite team |

---

## 2. React 18 → React 19

### Estado anterior
```json
"react": "^18.3.1",
"react-dom": "^18.3.1"
```

### Estado actual
```json
"react": "^19.2.4",
"react-dom": "^19.2.4"
```

### Justificación

React 19 es la versión estable actual. Introduce mejoras de rendimiento en el reconciliador y nuevas APIs. No hay breaking changes para este proyecto ya que no usaba ninguna API removida.

### Cambios de código aplicados

Con la migración a React 19 se aprovechó para modernizar el código:

| Patrón legacy | Patrón React 19 | Archivos afectados |
|---|---|---|
| `forwardRef((props, ref) =>` | `({ ref, ...props }) =>` | Indicadores.jsx, HeaderBandejaAsignados.jsx, General.jsx |
| `React.useState(` | `useState(` | Header.jsx, MateriasTable.jsx, TipoPartesTable.jsx |
| `import React from 'react'` (sin uso) | Eliminado | BreadcrumbsView.jsx, Carpeta.jsx, Exhorto.jsx |
| `propTypes` | Eliminado | TopBarTables.jsx |

### Seguridad

Se identificaron CVEs críticos en React 19 (CVE-2025-55182 CVSS 10.0, CVE-2025-55184, CVE-2025-55183). **Este proyecto no está afectado** por dos razones:

1. Las vulnerabilidades son exclusivas de React Server Components, tecnología que requiere un framework como Next.js App Router. Este proyecto es una SPA pura con Vite.
2. La versión instalada (19.2.5) es posterior a todos los parches publicados (19.2.4).

---

## 3. MUI v5 → MUI v7/v8

### Estado anterior
```json
"@mui/base": "^5.0.0-beta.40",
"@mui/icons-material": "5.11.16",
"@mui/material": "5.16.7",
"@mui/x-data-grid": "5.17.24",
"@mui/x-date-pickers": "6"
```

### Estado actual
```json
"@mui/icons-material": "^7.0.0",
"@mui/material": "^7.0.0",
"@mui/x-data-grid": "^8.0.0",
"@mui/x-date-pickers": "^8.0.0"
```

### Justificación

MUI v5 fue la versión activa durante 2021-2023. La versión 7 es la LTS actual con soporte oficial para React 19. La versión 6 fue un paso intermedio que se omitió intencionalmente para saltar directamente a la versión estable más moderna.

`@mui/base` (v5-beta) fue eliminado ya que sus primitivos fueron absorbidos por `@mui/material` en versiones posteriores.

### Beneficios obtenidos

- Soporte nativo React 19 sin warnings de peer dependencies
- Mejoras de rendimiento en DataGrid v8 (virtualización mejorada)
- DatePickers v8 con soporte mejorado para `dayjs`
- Componente `Grid` v2 con API simplificada (size prop en lugar de xs/sm/md)
- Correcciones de accesibilidad WCAG incluidas

---

## 4. react-router-dom v6 → v7

### Estado anterior
```json
"react-router-dom": "^6.26.0"
```

### Estado actual
```json
"react-router-dom": "^7.14.1"
```

### Justificación

React Router v7 unifica el API de Data Router introducido en v6.4 y añade compatibilidad total con React 19. El equipo de Remix fusionó ambos proyectos en React Router v7, haciendo de esta la versión con mayor proyección de mantenimiento a largo plazo.

El código de rutas del proyecto no requirió cambios ya que ya usaba el API de v6 moderno (`createBrowserRouter` / `<RouterProvider>`).

---

## 5. Autenticación: @react-keycloak/web → keycloak-js nativo

### Estado anterior
```json
"@react-keycloak/web": "^3.4.0",
"keycloak-js": "^25.0.2"
```

### Estado actual
```json
"keycloak-js": "^25.0.2"
```

### Justificación

`@react-keycloak/web` es un wrapper no oficial sobre `keycloak-js` cuyo último release fue en 2022 y que no tiene soporte para React 18+ ni React 19. El proyecto ya había migrado a una implementación propia en `keycloakConf.jsx` usando `keycloak-js` directamente, por lo que el wrapper era una dependencia muerta.

La implementación personalizada ofrece:
- Control total sobre el ciclo de vida del token
- Renovación automática de token cada 30 segundos
- Deduplicación de llamadas `updateToken` via `refreshPromiseRef`
- Manejo de sesión expirada con UI integrada
- Compatible con cualquier versión futura de `keycloak-js`

---

## 6. Google Maps: @react-google-maps/api → @vis.gl/react-google-maps

### Estado anterior
```json
"@react-google-maps/api": "^2.20.7"
```

### Estado actual
```json
"@vis.gl/react-google-maps": "^1.8.3"
```

### Justificación

`@react-google-maps/api` presentaba dos problemas críticos:

1. **Mantenimiento inactivo** — sin releases desde 2023, sin soporte declarado para React 19.
2. **API de Google deprecada** — usaba `google.maps.Marker`, deprecado por Google en febrero de 2024 y eliminado de su plataforma.

`@vis.gl/react-google-maps` es la librería **mantenida directamente por el equipo de Google** (parte del proyecto vis.gl de Uber/Google). Usa `AdvancedMarker` que es la API actual de Google Maps.

### Cambios en el componente MapaGoogle

| Aspecto | Antes | Después |
|---|---|---|
| Carga del script | `useLoadScript` hook | `<APIProvider>` wrapper |
| Disponibilidad API | `isLoaded` boolean | `useApiIsLoaded()` hook |
| Contenedor del mapa | `<GoogleMap onLoad={ref}>` | `<Map center={} zoom={}>` controlado por estado |
| Marcador | `<Marker>` (deprecado) | `<AdvancedMarker>` |
| Panning programático | `mapRef.current.panTo()` | `setCenter(position)` estado React |
| Evento click | `e.latLng.lat()` (función) | `e.detail.latLng.lat` (número plano) |

**Variable de entorno requerida:** `REACT_APP_GOOGLE_MAP_ID` (Map ID de Google Cloud Console).

---

## 7. Calendario: react-big-calendar → implementación custom

### Estado anterior
```json
"react-big-calendar": "^1.17.0"
```

### Estado actual
Eliminado. Calendario implementado de forma nativa en `src/components/Calendario/`.

### Justificación

`react-big-calendar` era una dependencia pesada (~150KB gzip) con una API de personalización limitada que no se adaptaba a los requerimientos visuales del sistema judicial (vistas de agenda, bloques de audiencias, horarios de juzgados). La implementación custom ofrece control total sobre la lógica de negocio específica del dominio.

---

## 8. Alertas: sweetalert2 + react-sweetalert2 → MUI Snackbar

### Estado anterior
```json
"react-sweetalert2": "^0.6.0",
"sweetalert2": "^11.12.4"
```

### Estado actual
Eliminados. Reemplazados por el hook `useSnackbar` en `src/hooks/SnackbarProvider/`.

### Justificación

Sweetalert2 es una librería externa con su propio sistema de estilos que no integra con el tema de MUI. La migración a un `SnackbarProvider` basado en `@mui/material` garantiza coherencia visual con el design system del proyecto, soporte para dark/light mode, y elimina ~40KB del bundle.

---

## 9. Entornos: env-cmd → Vite env nativo

### Estado anterior
```json
"env-cmd": "^10.1.0",
"scripts": {
  "build:staging": "env-cmd -f .env.staging yarn build"
}
```

### Estado actual
```json
"scripts": {
  "build": "vite build"
}
```

### Justificación

Vite maneja archivos `.env`, `.env.staging`, `.env.alpha`, `.env.beta` de forma nativa a través de su sistema de [modos](https://vitejs.dev/guide/env-and-mode). No se requiere ninguna herramienta externa. `env-cmd` era una dependencia de runtime mal ubicada (debería ser devDependency) que no aportaba valor en el contexto de Vite.

---

## 10. Testing: dependencias eliminadas

### Estado anterior
```json
"@testing-library/jest-dom": "^5.17.0",
"@testing-library/react": "^13.4.0",
"@testing-library/user-event": "^13.5.0"
```

### Estado actual
Eliminados.

### Justificación

El proyecto contenía un único test (`App.test.jsx`) heredado del boilerplate de CRA que probaba `renders learn react link` — una prueba que nunca fue válida para este proyecto y que no pasaría en ningún caso. Mantener dependencias de testing sin tests reales genera deuda técnica y falsa sensación de cobertura.

Se eliminó también `App.test.jsx`. Cuando se implemente una estrategia de testing real, se recomienda usar **Vitest** (nativo de Vite) + `@testing-library/react` v16.

---

## 11. TinyMCE: v5 → v6 + paquete `tinymce` separado

### Estado anterior
```json
"@tinymce/tinymce-react": "^5.1.1"
```

### Estado actual
```json
"@tinymce/tinymce-react": "^6.3.0",
"tinymce": "^8.4.0"
```

### Justificación

TinyMCE React v6 + TinyMCE v8 son las versiones con soporte oficial para React 19 (confirmado desde TinyMCE 7.8). El paquete `tinymce` independiente permite usar la versión self-hosted sin depender de TinyMCE Cloud para el bundle de producción, eliminando latencia de CDN externo.

---

## Resumen de dependencias eliminadas

| Dependencia | Razón de eliminación |
|---|---|
| `react-scripts` | CRA deprecado, reemplazado por Vite |
| `@react-keycloak/web` | Sin uso, reemplazado por implementación custom |
| `@react-google-maps/api` | Sin mantenimiento, reemplazado por `@vis.gl/react-google-maps` |
| `react-big-calendar` | Reemplazado por calendario custom |
| `react-sweetalert2` | Reemplazado por MUI Snackbar |
| `sweetalert2` | Reemplazado por MUI Snackbar |
| `env-cmd` | Vite maneja envs nativamente |
| `web-vitals` | Sin uso en el proyecto |
| `@testing-library/jest-dom` | Sin tests reales |
| `@testing-library/react` | Sin tests reales |
| `@testing-library/user-event` | Sin tests reales |
| `@mui/base` | Absorbido por `@mui/material` v7 |

**Total:** 12 dependencias eliminadas del bundle de producción.

---

## Métricas comparativas (build de producción)

| Métrica | Legacy (CRA) | Actual (Vite) |
|---|---|---|
| Tiempo de build | ~75s | ~8s |
| Bundle JS (gzip) | ~850KB (estimado) | 593KB |
| Módulos procesados | ~8,000 | 12,816 |
| Vulnerabilidades (audit) | Múltiples (CRA legacy) | 0 |
| Soporte React 19 | No | Sí (stack completo) |
