# React 19 Migration

**Fecha:** 2026-04-17  
**Versión anterior:** React 18.3.1  
**Versión actual:** React 19.2.5

---

## Resumen ejecutivo

La migración se completó sin breaking changes. El build de producción pasa correctamente con 12,816 módulos transformados.

---

## Cambios realizados

### 1. Upgrade de dependencias

```bash
yarn add react@19 react-dom@19
# + reemplazos previos que dejaron el stack listo:
yarn remove @react-keycloak/web        # no se usaba
yarn remove env-cmd                    # no se usaba
yarn remove web-vitals                 # no se usaba
yarn remove @testing-library/jest-dom  # solo test boilerplate
yarn remove @testing-library/react     # solo test boilerplate
yarn remove @react-google-maps/api     # migrado a @vis.gl/react-google-maps
yarn add "@vis.gl/react-google-maps"
```

### 2. `forwardRef` → ref como prop directa (React 19)

React 19 permite pasar `ref` como prop normal sin wrapper. Los 3 componentes afectados fueron migrados.

| Archivo | Cambio |
|---|---|
| [Indicadores.jsx](src/components/Indicadores/Indicadores.jsx) | `forwardRef(({isRecepcion}, ref) =>` → `({ isRecepcion, ref }) =>` |
| [HeaderBandejaAsignados.jsx](src/pages/Bandejas/Asignado/Grid/HeaderBandejaAsignados.jsx) | `forwardRef((_, ref) =>` → `({ ref }) =>` |
| [General.jsx](src/pages/Bandejas/Audiencias/Tabs/General.jsx) | `forwardRef(({...props}, ref) =>` → `({...props, ref }) =>` |

`useImperativeHandle` no requiere cambios — funciona igual con ref como prop.

### 3. `propTypes` eliminado

`propTypes` está deprecado en React 19. Eliminado de [TopBarTables.jsx](src/components/Table/TopBarTables.jsx).

### 4. `React.useState` → `useState`

Uso del namespace `React.` reemplazado por imports nombrados.

| Archivo | Instancias |
|---|---|
| [Header.jsx](src/components/Header/Header.jsx) | 2 |
| [MateriasTable.jsx](src/pages/Catalogos/Materias/CRUD/MateriasTable.jsx) | 2 |
| [TipoPartesTable.jsx](src/pages/Catalogos/TipoPartes/CRUD/TipoPartesTable.jsx) | 3 |

### 5. Imports `React` sin uso eliminados

Con la transformación JSX automática (React 17+), el import de React no es necesario salvo que se use explícitamente.

- [BreadcrumbsView.jsx](src/components/Breadcrumb/BreadcrumbsView.jsx)
- [Carpeta.jsx](src/pages/Bandejas/Carpeta/Carpeta.jsx)
- [Exhorto.jsx](src/pages/Bandejas/Asignado/detalle/Tabs/General/Detalle/Exhorto.jsx)

### 6. MapaGoogle migrado a `@vis.gl/react-google-maps`

`@react-google-maps/api` estaba sin mantenimiento activo y usaba `Marker` (deprecado por Google en Feb 2024).

| Antes | Después |
|---|---|
| `useLoadScript` + `isLoaded` | `APIProvider` + `useApiIsLoaded()` |
| `<GoogleMap onLoad={ref}>` | `<Map center={} zoom={}>` controlado |
| `mapRef.panTo()` | `setCenter()` estado React |
| `<Marker>` (deprecado Google) | `<AdvancedMarker>` |
| `e.latLng.lat()` (función) | `e.detail.latLng.lat` (número) |

**Variable de entorno requerida:** `REACT_APP_GOOGLE_MAP_ID` (Map ID de Google Cloud Console).

---

## Lo que NO se cambió (intencional)

### ErrorBoundary — clase de React

[ErrorBoundary.jsx](src/components/ErrorBoundary/ErrorBoundary.jsx) usa `class extends Component`. Esto es correcto: React 19 aún no tiene un hook equivalente a `componentDidCatch`. Se mantiene como clase hasta que React lo soporte nativamente.

---

## Stack de dependencias post-migración

| Paquete | Versión | React 19 |
|---|---|---|
| `react` / `react-dom` | 19.2.5 | ✅ |
| `@mui/material` | v7 | ✅ |
| `@mui/x-data-grid` | v8 | ✅ |
| `@mui/x-date-pickers` | v8 | ✅ |
| `@emotion/react` / `styled` | v11 | ✅ |
| `react-router-dom` | v7 | ✅ |
| `@vis.gl/react-google-maps` | v1.8.3 | ✅ |
| `@tinymce/tinymce-react` | v6.3 | ✅ |
| `keycloak-js` | v25 | ✅ |
| `axios` / `dayjs` | latest | ✅ |
| `@vitejs/plugin-react` | v6 | ✅ |
