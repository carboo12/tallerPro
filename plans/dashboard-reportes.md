# Plan: Dashboard / Reportes para tallerPro

## 🎯 Objetivo
Agregar una nueva vista **Dashboard / Reportes** al sistema tallerPro que muestre métricas operativas y financieras calculadas **100% en el cliente** (sin tocar el backend existente). La vista se enfoca en un **Mínimo Viable informativo**: 4 KPIs, un gráfico de estados, top 5 productos y top 5 servicios.

---

## 📐 Arquitectura propuesta

### Estructura de archivos
```
src/
├── components/
│   └── DashboardView.tsx          # NUEVO - componente principal
├── lib/
│   ├── dashboardMetrics.ts        # NUEVO - funciones puras de cálculo
│   └── chartUtils.tsx             # NUEVO - renderizado SVG de gráficas
```

### Integración con el sistema existente
- **Header.tsx**: agregar nueva pestaña "Dashboard" (icono `LayoutDashboard` ya importado)
- **App.tsx**: extender el tipo de `activeTab` para incluir `'dashboard'`, renderizar `<DashboardView />` cuando esté seleccionada
- **Datos**: pasar como props los mismos arrays que ya carga [`fetchInitialData`](src/App.tsx:91): `equipos`, `ordenes`, `productos`, `servicios`
- **Sin backend nuevo**: todo se calcula en cliente

### Diagrama de flujo
```mermaid
flowchart LR
    A["App.tsx<br/>(estado existente)"] -->|props| B["DashboardView"]
    B --> C["dashboardMetrics.ts<br/>funciones puras"]
    C --> D["KPIs calculados"]
    C --> E["Distribución por estado"]
    C --> F["Top 5 productos"]
    C --> G["Top 5 servicios"]
    B --> H["chartUtils.tsx<br/>barras SVG"]
```

---

## 🧩 Componentes a construir

### 1. `src/lib/dashboardMetrics.ts`
Funciones puras (sin estado, sin React) que reciben los arrays y retornan métricas:

| Función | Entrada | Salida | Descripción |
|---|---|---|---|
| `calcularKPIs(equipos, ordenes)` | `EquipoRecepcion[]`, `OrdenTrabajo[]` | `DashboardKPIs` | Total equipos, total ingresos pagados, ticket promedio, pendientes |
| `distribucionPorEstado(equipos)` | `EquipoRecepcion[]` | `Record<EstadoEquipo, number>` | Conteo por cada estado |
| `topProductos(ordenes, n=5)` | `OrdenTrabajo[]`, `number` | `ItemRanking[]` | Top productos por cantidad vendida |
| `topServicios(ordenes, n=5)` | `OrdenTrabajo[]`, `number` | `ItemRanking[]` | Top servicios por cantidad vendida |

**Tipos nuevos en [`src/types/index.ts`](src/types/index.ts:1):**
```ts
export interface DashboardKPIs {
  totalEquipos: number;
  ingresosTotales: number;
  ticketPromedio: number;
  equiposPendientes: number;
}

export interface ItemRanking {
  nombre: string;
  cantidad: number;
  ingresos: number;
}
```

### 2. `src/lib/chartUtils.tsx`
Renderizado de gráficos de barras con SVG (sin dependencias nuevas — cero costo de bundle):
- `BarChart({ data, color, formatter })`: barras horizontales con etiqueta y valor
- Reutilizable para Top 5 productos y Top 5 servicios

**Nota**: se descarta Recharts/Chart.js para mantener bundle ligero; SVG nativo basta para barras.

### 3. `src/components/DashboardView.tsx`
Componente presentacional que recibe props y organiza la UI:

```
┌─────────────────────────────────────────────────────┐
│  HEADER DE SECCIÓN                                  │
│  "Panel de Control" · subtítulo                     │
├─────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │ TOTAL    │ │ INGRESOS │ │ TICKET   │ │ PEND.  │ │
│  │ EQUIPOS  │ │ COBRADOS │ │ PROMEDIO │ │ REPAR. │ │
│  │   42     │ │ $3,450   │ │ $145.20  │ │   8    │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
├─────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐                │
│  │ DISTRIBUCIÓN │  │ TOP 5        │                │
│  │ POR ESTADO   │  │ PRODUCTOS    │                │
│  │  (barras)    │  │  (barras)    │                │
│  └──────────────┘  └──────────────┘                │
│  ┌──────────────┐                                  │
│  │ TOP 5        │                                  │
│  │ SERVICIOS    │                                  │
│  └──────────────┘                                  │
└─────────────────────────────────────────────────────┘
```

**Estilo**: reutilizar las clases existentes (`glass-panel`, `glass-input`, paleta `indigo/purple/emerald/amber`), manteniendo la estética dark del Header.

---

## 🔧 Cambios en archivos existentes

### [`src/types/index.ts`](src/types/index.ts:1)
- Agregar `DashboardKPIs` y `ItemRanking` (ver arriba)

### [`src/components/Header.tsx`](src/components/Header.tsx:28)
- Extender `activeTab` type para incluir `'dashboard'`
- Agregar botón de pestaña con icono `LayoutDashboard` (ya importado)
- Posicionarlo como **primera pestaña** (es la vista por defecto lógica para `ADMIN`)

### [`src/App.tsx`](src/App.tsx:53)
- Extender tipo de `useState` para `activeTab`
- Importar `DashboardView`
- Renderizar el bloque cuando `activeTab === 'dashboard'`
- (Opcional) cambiar tab inicial a `'dashboard'` si rol es `ADMIN`

---

## 🎨 Diseño visual de las tarjetas KPI

Basado en el patrón existente en [`App.tsx`](src/App.tsx:354):

| KPI | Icono | Color | Borde izquierdo |
|---|---|---|---|
| Total Equipos | `Smartphone` | indigo | `border-l-indigo-500` |
| Ingresos Cobrados | `TrendingUp` | emerald | `border-l-emerald-500` |
| Ticket Promedio | `DollarSign` | amber | `border-l-amber-500` |
| Equipos Pendientes | `Clock` | purple | `border-l-purple-500` |

---

## ✅ Criterios de aceptación

1. La pestaña "Dashboard" aparece en el Header y es clickeable
2. Al entrar, muestra 4 KPIs con valores reales (no placeholders)
3. El gráfico de distribución por estado muestra los 6 estados (`RECIBIDO`, `EN_DIAGNOSTICO`, `ESPERA_APROBACION`, `REPARADO`, `ENTREGADO`, `CANCELADO`) con conteo
4. Top 5 productos y Top 5 servicios muestran nombre, cantidad e ingresos (formato moneda)
5. La vista funciona con los datos ya cargados — sin fetches adicionales
6. Estilo coherente con el resto de la app (dark glass panels, paleta indigo)
7. Cero dependencias nuevas en `package.json`
8. TypeScript estricto — sin `any`

---

## 🚫 Lo que NO se hace (alcance MVP)

- ❌ Endpoints nuevos en `server.ts`
- ❌ Series temporales / gráficos de tendencia
- ❌ Filtros por rango de fechas
- ❌ Exportación a PDF / Excel
- ❌ Permisos por rol (tabla siempre visible para todos los roles)
- ❌ Persistencia de configuración del dashboard

---

## 🔄 Orden de ejecución sugerido

1. Extender tipos en [`src/types/index.ts`](src/types/index.ts:1)
2. Crear [`src/lib/dashboardMetrics.ts`](src/lib/dashboardMetrics.ts:1) con funciones puras y tests mentales
3. Crear [`src/lib/chartUtils.tsx`](src/lib/chartUtils.tsx:1) con `BarChart` en SVG
4. Crear [`src/components/DashboardView.tsx`](src/components/DashboardView.tsx:1) usando las funciones y el chart
5. Modificar [`src/components/Header.tsx`](src/components/Header.tsx:28) para nueva pestaña
6. Modificar [`src/App.tsx`](src/App.tsx:53) para wire-up de la vista
7. Verificación visual: abrir el navegador y revisar que los datos cuadren con las otras vistas
