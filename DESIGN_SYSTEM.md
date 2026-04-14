# Sistema de Diseño UI / UX (Trials React)

Estándares visuales, patrones de arquitectura de interfaz y lineamientos de estilo responsivo para una aplicación profesional y de alto nivel. Diseñado para transmitir autoridad, confianza y modernidad con un toque premium en cada interacción.

---

## ⚠️ REGLA CRÍTICA: Colores Dinámicos, NO Hardcodeados

**NUNCA agregues colores de manera directa en componentes.** Todos los colores deben ser dinámicos según el tema (Light/Dark).

### ❌ Prohibido (Hardcodeado)
```jsx
// ❌ MAL - Color fijo que no se adapta
<Typography sx={{ color: '#ffffff' }}>Texto blanco</Typography>

// ❌ MAL - Valor fallback que anula la responsividad
<Typography sx={{ color: 'var(--dark-text-primary, #fff)' }}>

// ❌ MAL - Colores directos sin variables
<Box sx={{ backgroundColor: '#1e1e1e' }}>
```

### ✅ Correcto (Dinámico)
```jsx
// ✅ BIEN - Usa variables CSS que cambian por tema
<Typography sx={{ color: 'var(--color-text-primary)' }}>

// ✅ BIEN - Usa clases CSS predefinidas
<Typography className="text-primary">

// ✅ BIEN - Para componentes, confía en MUI theme
<Box sx={{ bgcolor: 'background.paper' }}>
```

### Variables CSS Disponibles

Tu proyecto usa un sistema de variables CSS con soporte para dos temas:

```css
/* MODO CLARO (por defecto) */
:root {
  --color-text-primary: #333333;      /* Gris oscuro */
  --color-text-secondary: #6b7280;    /* Gris medio */
  --color-error: #D32F2F;
  --color-success: #2E7D32;
  --color-warning: #ED6C02;
  --color-info: #1976D2;
}

/* MODO OSCURO */
[data-theme='dark'] {
  --color-text-primary: #ffffff;      /* Blanco */
  --color-text-secondary: #b0b0b0;    /* Gris claro */
  --color-error: #F44336;
  --color-success: #66BB6A;
  --color-warning: #FFA726;
  --color-info: #29B6F6;
}
```

### Clases CSS Predefinidas (Con Auto-Tema)

Usa estas clases en lugar de estilos inline:

```jsx
// Texto Primario
<Typography className="text-primary">
// Texto Secundario
<Typography className="text-muted">
// Estados Semánticos
<Typography className="text-error">
<Typography className="text-success">
<Typography className="text-warning">
<Typography className="text-info">

// Botones
<Button className="button-save">Guardar</Button>
<Button className="button-close">Cerrar</Button>
<Button className="button-validation">Validar</Button>

// Tarjetas
<Box className="card-form">Contenido</Box>
```

### Pauta: Selecciona por Prioridad

| Prioridad | Método | Ejemplo |
|-----------|--------|---------|
| 1️⃣ **Clases CSS** | Clase predefinida | `className="text-primary"` |
| 2️⃣ **Variables CSS** | Variable dinámica | `color: 'var(--color-text-primary)'` |
| 3️⃣ **MUI Palette** | Sistema de tema MUI | `color: 'primary.main'` |
| ❌ **Nunca** | Colores hardcodeados | `color: '#ffffff'` |

---

## 1. Paleta de Colores y Variables Semánticas

### Colores Base (Variables CSS)
```css
:root {
  /* Colores Primarios */
  --primary-gold: #D4AF37;      /* Dorado premium */
  --primary-dark: #1a1a2e;       /* Azul marino profundo */
  --primary-light: #16213e;      /* Azul acero claro */
  
  /* Grises Neutros */
  --gray-100: #f5f5f5;
  --gray-200: #eeeeee;
  --gray-300: #e0e0e0;
  --gray-400: #bdbdbd;
  --gray-500: #9e9e9e;
  --gray-600: #757575;
  --gray-700: #616161;
  
  /* Estados Semánticos */
  --color-success: #4caf50;
  --color-warning: #ff9800;
  --color-error: #f44336;
  --color-info: #2196f3;
  
  /* Modo Oscuro */
  --dark-bg-primary: #0f0f0f;
  --dark-bg-secondary: #1e1e1e;
  --dark-surface: #2a2a2a;
  --dark-border: #333333;
  --dark-text-primary: #ffffff;
  --dark-text-secondary: #b0b0b0;
  
  /* Espaciado */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
}
```

### Uso en Componentes
```jsx
// Para colores de texto
color: var(--primary-gold);          // Títulos y acentos
color: var(--color-error);           // Validaciones
color: var(--dark-text-secondary);   // Texto auxiliar

// Para fondos
backgroundColor: var(--dark-surface);
borderColor: var(--dark-border);
```

---

## 2. Patrón de Tarjetas Elevadas (`.card-form`)

### Estructura Base
Las tarjetas son bloques lógicos que organizan información temáticamente, creando una jerarquía visual clara y evitando que los campos se pierdan en el espacio vacío.

```jsx
<Box className="card-form" sx={{ mt: 4 }}>
    {/* Encabezado */}
    <Box sx={{ mb: 2 }}>
        <Typography 
            variant="h6" 
            className="text-primary" 
            sx={{ fontWeight: 700, letterSpacing: 0.5 }}
        >
            Título de la Sección
        </Typography>
        <Divider sx={{ mt: 1.5 }} />
    </Box>
    
    {/* Contenido */}
    <Grid container spacing={2}>
        {/* Campos aquí */}
    </Grid>
</Box>
```

### Estilos CSS para `.card-form`
```css
.card-form {
  padding: 24px;                    /* Espaciado interno premium */
  border-radius: 12px;              /* Esquinas suaves */
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);  /* Sombra elevada */
  background: linear-gradient(135deg, rgba(255,255,255,0.03), transparent);
  backdrop-filter: blur(8px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Modo Oscuro */
@media (prefers-color-scheme: dark) {
  .card-form {
    background-color: var(--dark-surface);
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
    border: 1px solid var(--dark-border);
  }
  
  .card-form:hover {
    box-shadow: 0 6px 24px rgba(212,175,55,0.08);
  }
}

/* Light Mode */
@media (prefers-color-scheme: light) {
  .card-form {
    background-color: #fafafa;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    border: 1px solid var(--gray-200);
  }
}
```

### Pautas de Agrupación
- **Datos Identificadores**: Expediente, Año, Juzgado
- **Partes Interesadas**: Actor, Demandado
- **Configuración**: Tipo y Sala
- **Temporalidad**: Fecha, Hora, Duración
- **Descripción**: Notas y observaciones

---

## 3. Componentes de Entrada Optimizados (Smart Focus)

### TextFields con Estados
Los campos se inyectan globalmente con estilos que mejoran la experiencia táctil y la legibilidad.

```jsx
<TextField
    name="campo"
    label="Etiqueta Descriptiva"
    variant="outlined"
    fullWidth
    error={!!errorMessages.campo}
    helperText={errorMessages.campo || ""}
    value={formData.campo || ''}
    onChange={handleChange}
/>
```

### Estados Visuales
```css
/* Estado en Reposo */
.MuiOutlinedInput-root {
  background-color: var(--gray-100);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Estado Focus (Interacción) */
.MuiOutlinedInput-root:focus-within {
  background-color: var(--gray-50);
  border-color: var(--primary-gold);
  box-shadow: 0 0 0 3px rgba(212,175,55,0.1);
}

/* Estado Error */
.MuiOutlinedInput-root.Mui-error {
  border-color: var(--color-error);
  background-color: rgba(244,67,54,0.02);
}

/* Modo Oscuro */
@media (prefers-color-scheme: dark) {
  .MuiOutlinedInput-root {
    background-color: rgba(255,255,255,0.05);
    color: var(--dark-text-primary);
  }
  
  .MuiOutlinedInput-root:focus-within {
    border-color: var(--primary-gold);
    box-shadow: 0 0 0 3px rgba(212,175,55,0.15);
  }
}
```

### Autocomplete y Select
Mantienen los mismos estados de focus pero con dropdown refinado:
```jsx
<Autocomplete
    options={items}
    getOptionLabel={(option) => option.nombre}
    slotProps={{
        paper: {
            sx: { 
                backgroundColor: 'var(--dark-surface)',
                maxHeight: '300px',
                borderRadius: '8px'
            }
        }
    }}
/>
```

---

## 4. Barras de Acción Flotantes (Glassmorphism Avanzado)

### Componente `<Acciones>`
Implementa el efecto vidrio esmerilado con máxima adherencia visual.

```jsx
<Box className="static-buttons" sx={{ zIndex: 100 }}>
    <Box sx={{
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        backgroundColor: 'rgba(26,26,46,0.7)',
        border: '1px solid rgba(212,175,55,0.1)',
        borderRadius: '12px',
        padding: '16px 24px',
        display: 'flex',
        gap: '12px'
    }}>
        <Button className="button-save">Guardar</Button>
        <Button className="button-cancel">Cancelar</Button>
    </Box>
</Box>
```

### Estilos CSS
```css
.static-buttons {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 16px 24px;
  margin-bottom: 24px;
  width: 100%;
}

/* Botones Premium */
.button-save {
  background: linear-gradient(135deg, var(--primary-gold), #c9a227);
  color: var(--primary-dark);
  font-weight: 600;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 12px rgba(212,175,55,0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.button-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(212,175,55,0.4);
}

.button-cancel {
  background: transparent;
  color: var(--gray-400);
  border: 1px solid var(--gray-400);
  transition: all 0.3s ease;
}

.button-cancel:hover {
  color: var(--gray-300);
  border-color: var(--gray-300);
}
```

---

## 5. Sistema de Tipografía y Retroalimentación

### Jerarquía Tipográfica
```jsx
{/* Títulos Principales */}
<Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: 0.5 }} />

{/* Subtítulos */}
<Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'var(--gray-600)' }} />

{/* Texto Cuerpo */}
<Typography variant="body1" sx={{ lineHeight: 1.6 }} />

{/* Texto Auxiliar */}
<Typography variant="caption" sx={{ color: 'var(--dark-text-secondary)' }} />
```

### Retroalimentación Visual
```jsx
// Validación en Tiempo Real
{errorMessages.campo && (
    <FormHelperText 
        sx={{ 
            color: 'var(--color-error)',
            fontWeight: 500,
            mt: 1
        }}
    >
        {errorMessages.campo}
    </FormHelperText>
)}

// Mensajes de Éxito (Snackbar)
showSnackbar("Acción completada", "success");

// Mensajes de Advertencia
showSnackbar("Por favor revise los campos", "warning");
```

### Colores Semánticos
```css
/* Nunca usar colores absolutos */
✅ color: var(--color-error);
❌ color: red;

✅ color: var(--primary-gold);
❌ color: #FFD700;
```

---

## 6. Diseño Responsive (Mobile-First)

### Breakpoints Estándar de MUI

```jsx
// Material-UI Breakpoints
xs: 0px      (Móvil)
sm: 600px    (Tablet pequeña)
md: 960px    (Tablet grande)
lg: 1280px   (Desktop)
xl: 1920px   (Desktop grande)
```

### Pauta: Mobile-First

**Siempre comienza con móvil y expande hacia desktop:**

```jsx
// ✅ CORRECTO - Mobile-first
<Grid item xs={12} sm={12} md={6} lg={6}>
// Móvil: 100% (12/12)
// Tablet: 100% (12/12)
// Desktop: 50% (6/12)

// ❌ INCORRECTO - Desktop-first (problemático en tablets)
<Grid item xs={6} sm={6} md={6}>
// Todos ocupan 50%, comprimido en móvil
```

### Ejemplo Práctico: Formulario de Audiencias

```jsx
{/* Dos Columnas que se adaptan */}
<Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
  {/* Columna 1: Formulario */}
  {/* En móvil/tablet: 100% ancho
      En desktop: 50% ancho */}
</Grid>

<Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
  {/* Columna 2: Calendario */}
  {/* En móvil/tablet: 100% ancho
      En desktop: 50% ancho */}
</Grid>
```

### Campos con Responsive Columns

```jsx
{/* Tres campos que se adaptan */}
<Grid container spacing={2}>
  <Grid item xs={12} sm={12} md={6} lg={4}>
    {/* Móvil: full width (12/12)
        Tablet: medio (6/12)
        Desktop: tercio (4/12) */}
  </Grid>
  
  <Grid item xs={12} sm={12} md={6} lg={4}>
    {/* Igual que arriba */}
  </Grid>
  
  <Grid item xs={12} sm={12} md={12} lg={4}>
    {/* Móvil: full width (12/12)
        Tablet: full width (12/12)
        Desktop: tercio (4/12) */}
  </Grid>
</Grid>
```

### Espaciado Responsive

```jsx
// Padding dinámico según pantalla
sx={{ 
  p: { xs: 2, sm: 3, md: 4 },    // 8px, 12px, 16px, 24px
  mt: { xs: 1, md: 2, lg: 3 },   // 8px, 16px, 24px
  gap: { xs: 1, sm: 2, md: 3 }   // 8px, 16px, 24px
}}
```

### Ocultar/Mostrar en Breakpoints

```jsx
// Ocultar en móvil, mostrar en desktop
<Box sx={{ display: { xs: 'none', md: 'block' } }}>
  {/* Solo visible en md y mayores */}
</Box>

// Mostrar solo en móvil
<Box sx={{ display: { xs: 'block', md: 'none' } }}>
  {/* Solo visible en xs y sm */}
</Box>
```

---

## 7. Espaciado y Layout

### Sistema de Grid
```jsx
{/* Full Width */}
<Grid item xs={12} />

{/* Columnas Responsivas */}
<Grid item xs={12} sm={6} md={4} lg={3} />

{/* Espaciado Consistente */}
<Grid container spacing={2}>  // 16px entre items
<Grid container spacing={3}>  // 24px entre items
```

### Márgenes Estándar
```jsx
// Entre tarjetas
sx={{ mt: 4 }}  // 32px

// Dentro de tarjetas
sx={{ mb: 3 }}  // 24px

// Entre elementos
sx={{ gap: 2 }} // 16px
```

---

## 8. Animaciones y Transiciones

### Timing Estándar
```css
transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);  /* Rápido */
transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);  /* Normal */
transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);  /* Lento */
```

### Efectos Premium
```css
/* Elevación en Hover */
.card-form:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
}

/* Focus Glow */
.MuiOutlinedInput-root:focus-within {
  box-shadow: 0 0 0 3px rgba(212,175,55,0.1);
}
```

---

## 9. Accesibilidad y Contraste

### Ratios de Contraste
- Texto primario: mínimo 4.5:1
- Texto secundario: mínimo 3:1
- Bordes interactivos: mínimo 3:1

### Implementación
```jsx
// Colores con suficiente contraste
sx={{ color: 'var(--color-text-primary)' }}  // ✅
sx={{ color: 'var(--color-text-secondary)' }} // ✅

// Siempre incluir helperText en campos
helperText={errorMessages.campo || ""}
```

---

## 10. Sistema de Temas y Archivos Clave

### Archivo de Configuración Principal

**`src/index.css`** es el corazón del sistema de temas:

```css
:root {
  /* Modo Claro (default) */
  --color-text-primary: #333333;
  --color-text-secondary: #6b7280;
  --primary-gold: #CDA052;
  /* ... más variables */
}

[data-theme='dark'] {
  /* Modo Oscuro (sobrescribe :root) */
  --color-text-primary: #ffffff;
  --color-text-secondary: #b0b0b0;
  --primary-gold: #CDA052; /* Mismo valor en ambos temas */
  /* ... más variables */
}
```

### Cómo Funciona

1. **Detecta el tema**: El proyecto usa `[data-theme='dark']` o `[data-theme='light']` en el elemento `<html>`
2. **Aplica variables**: CSS automáticamente usa las variables del tema activo
3. **Componentes responden**: Cualquier elemento que use `var(--color-text-primary)` se adapta

### Verificar Variables Disponibles

Antes de crear estilos nuevos, **revisa `src/index.css`** para:
- ✅ Encontrar variables existentes
- ✅ No duplicar definiciones
- ✅ Asegurar consistencia

### Agregar Nuevas Variables

Si necesitas una variable nueva, **agrégala en `src/index.css`** para ambos temas:

```css
:root {
  --my-new-color: #123456;
}

[data-theme='dark'] {
  --my-new-color: #abcdef;
}
```

Luego úsala en el código:
```jsx
<Box sx={{ color: 'var(--my-new-color)' }} />
```

---

## 11. Checklist de Implementación

### Colores y Temas
- [ ] ¿Usé clases CSS o variables `var(--)`?
- [ ] ¿Evité colores hardcodeados tipo `#ffffff` o `rgb()`?
- [ ] ¿Probé en modo claro Y modo oscuro?
- [ ] ¿Los textos tienen suficiente contraste en ambos temas?
- [ ] ¿Usé `--color-text-primary` para texto principal?
- [ ] ¿Usé `--color-text-secondary` para texto auxiliar?
- [ ] ¿Las nuevas variables están en `src/index.css`?

### Responsive Design
- [ ] ¿Probé en móvil (xs), tablet (sm/md) y desktop (lg/xl)?
- [ ] ¿Los campos ocupan 100% en móvil?
- [ ] ¿Los elementos se redimensionan sin overflow en tablets?
- [ ] ¿El layout es dos columnas en desktop pero una en móvil?
- [ ] ¿El espaciado es dinámico `p: { xs: 2, sm: 3, md: 4 }`?
- [ ] ¿Evité breakpoints fijos como `sm={6}` para todo?
- [ ] ¿Usé mobile-first: `xs={12} sm={12} md={6} lg={6}`?

---

## Resumen de Pautas Clave

| Aspecto | Pauta |
|---------|-------|
| **Card-form** | Padding 24px, border-radius 12px, shadow elevada |
| **TextFields** | Smart Focus, color dorado en focus, helper text siempre |
| **Barras de Acción** | Glassmorphism, z-index 100, sticky top |
| **Colores** | Usar variables CSS semánticas, nunca valores absolutos |
| **Espaciado** | Grid spacing 2-3, márgenes entre tarjetas mt:4 |
| **Tipografía** | h6 para títulos, fontWeight 700, letterSpacing 0.5 |
| **Transiciones** | cubic-bezier(0.4, 0, 0.2, 1), 0.2-0.4s |
| **Modo Oscuro** | Siempre usar variables --dark-*, fondos subtiles |

---

## Ejemplos de Implementación

### Formulario Completo
Ver `src/pages/Bandejas/Audiencias/Form/FormAudiencias.js` para referencia de implementación correcta de todas estas pautas.
