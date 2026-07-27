# 🛠️ TallerPro — Sistema Integral de Gestión para Talleres Técnicos

<div align="center">

![TallerPro Banner](https://img.shields.io/badge/TallerPro-v1.0.0-6366f1?style=for-the-badge&logo=shield&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript_5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express_4-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

**Plataforma de alta fidelidad con interfaz Dark Glassmorphism para recepción de equipos, control de diagnóstico, órdenes de trabajo, inventario de repuestos y facturación.**

[✨ Características Principales](#-características-principales) •
[🚀 Inicio Rápido](#-inicio-rápido) •
[💻 Tecnologías](#-tecnologías) •
[🏛️ Arquitectura](#%EF%B8%8F-estructura-del-proyecto) •
[👥 Roles de Usuario](#-roles-de-usuario)

---

</div>

## 📖 Acerca de TallerPro

**TallerPro** es un sistema web moderno, fluido y profesional diseñado para optimizar el flujo operativo de talleres de reparación electrónica (móviles, ordenadores, consolas y electrodomésticos). 

Su interfaz de usuario cuenta con un estilo premium **Dark Glassmorphism**, diseñado para brindar una experiencia de usuario ágil, limpia y visualmente atractiva sin comprometer la velocidad ni la densidad de información.

---

## ✨ Características Principales

### 📊 1. Panel de Control (Dashboard & Reportes)
- **Métricas KPIs en tiempo real**: Monitoreo de Total de Equipos Recibidos, Ingresos Cobrados, Ticket Promedio y Equipos Pendientes en reparación.
- **Visualización de Workflow**: Gráficas nativas en SVG para la distribución de equipos en cada etapa de estado.
- **Rankings Top 5**: Productos e insumos más utilizados y servicios más solicitados.

### 📱 2. Recepción & Generación de Tickets POS
- **Registro Rápido de Equipos**: Captura detallada de marca, modelo, número de serie, contraseña/patrón de acceso, falla reportada y accesorios incluidos.
- **Códigos QR y Barcodes**: Asignación automática de folio/ticket único con utilidades de escaneo y generación de código de barras.
- **Modal de Impresión POS & PDF**: Formato listo para impresoras térmicas de tickets y comprobantes para clientes.

### 🔬 3. Diagnóstico Técnico & Cotizador Dinámico
- **Workbench Técnico**: Panel interactivo para detallar diagnósticos, observaciones internas y cotización de mano de obra.
- **Asignación de Repuestos & Servicios**: Búsqueda rápida e incorporación de repuestos de inventario y servicios del catálogo a las órdenes de trabajo.
- **Cálculo Automático Financiero**: Subtotales, impuestos configurables (IVA/NIT/RFC), descuentos y actualización del estado de pago (`PENDIENTE`, `PAGADO`).

### 📦 4. Gestión de Inventario & Repuestos
- Control de existencias (stock) en tiempo real con alertas de insumos mínimos.
- Precios de compra, costo y precios de venta sugeridos.
- Categorización de componentes, pantallas, baterías, conectores y consumibles.

### 🛠️ 5. Catálogo de Servicios Técnicos
- Gestión centralizada de tipos de reparación (cambio de pantalla, micro-soldadura, mantenimiento térmico, reballing, software).
- Asignación de tarifas estándar y tiempos estimados de entrega.

### 👥 6. Directorio de Clientes & Historial
- Registro centralizado de clientes con información de contacto.
- Historial completo de equipos ingresados y facturación asociada por cliente.

### 🔐 7. Autenticación Real Multiusuario & Control de Acceso
- **Soporte de Roles Integrado**: Inicio de sesión seguro para Administradores (`ADMIN`), Técnicos (`TECNICO`) y Personal de Recepción (`RECEPCION`).
- **Control de Sesión**: Generación y persistencia de tokens de acceso (`localStorage`) con cierre de sesión seguro.
- **Asignación de Técnicos**: Asignación y cambio de técnico responsable directamente desde el banco de trabajo de diagnóstico.

### 🔑 8. Sistema de Licencia Anual
- **Validación de Suscripción**: Control de fecha de emisión, fecha de expiración anual y estado de vigencia.
- **Bloqueo Automático (`LicenciaBloqueoModal`)**: Protección que impide el uso no autorizado si la suscripción anual caduca.
- **Activación y Renovación**: Módulo de ingreso y activación de llaves de seriales desde la pestaña de ajustes.

### 🏢 9. Personalización del Taller & Tickets
- **Configuración de Datos del Establecimiento**: Nombre del taller, RFC/NIT/Registro Fiscal, teléfonos, correo, dirección física y logo.
- **Términos y Garantías Configurables**: Impresión dinámica del mensaje de política de garantía al pie de cada ticket entregado al cliente.

### 💾 10. Mantenimiento, Limpieza & Respaldos de BD
- **Exportación de Copias de Seguridad (Backup)**: Descarga directa del archivo de base de datos SQLite (`.sqlite`) con estampilla de fecha y hora.
- **Restauración (Restore)**: Carga de archivos de respaldo `.sqlite` previos para recuperación de información.
- **Limpieza Total (Reset)**: Función de vaciado de datos operacionales de prueba manteniendo usuarios, licencias y estructura limpia para producción.

### 📜 11. Historial de Auditoría & Logs del Sistema
- **Registro Automático de Eventos**: Monitoreo de acciones clave (inicios de sesión, creación/edición/eliminación de clientes, repuestos, servicios, equipos y operaciones de BD).
- **Visor de Auditoría (`LogsModal`)**: Interfaz para administradores con filtro de búsqueda por palabra clave, usuario o acción.

### 🤖 12. Asistente de Diagnóstico Técnico con IA (Google Gemini API)
- **Integración con Google Gemini**: Evaluación inteligente de fallas reportadas y notas del técnico para sugerir causas, procedimientos paso a paso y lista de insumos requeridos.

---


## 💻 Tecnologías

### Frontend
- **Framework**: [React 19](https://react.dev/) + [Vite 6](https://vitejs.dev/)
- **Lenguaje**: [TypeScript 5.8](https://www.typescriptlang.org/)
- **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/) (Diseño Dark Glassmorphism)
- **Iconografía**: [Lucide React](https://lucide.dev/)
- **Animaciones**: [Motion](https://motion.dev/)

### Backend & Base de Datos
- **Servidor**: [Node.js](https://nodejs.org/) + [Express 4](https://expressjs.com/)
- **Runtime Executer**: `tsx` (TypeScript Execute)
- **Base de Datos**: [sql.js](https://sql.js.org/) (Motor SQLite optimizado para Node.js y navegadores)
- **IA Integration**: `@google/genai` (Google Gemini SDK)

---

## 🚀 Inicio Rápido

### Prerrequisitos
Asegúrate de tener instalado:
- **Node.js** v18.0 o superior
- **npm** (o yarn/pnpm)

### 1. Clonar el repositorio
```bash
git clone https://github.com/carboo12/tallerPro.git
cd tallerPro
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno (opcional)
Crea o copia el archivo `.env` basado en `.env.example`:
```bash
cp .env.example .env
```
*(Si deseas habilitar el asistente de IA con Gemini, agrega tu API Key en `GEMINI_API_KEY`)*.

### 4. Iniciar servidor de desarrollo
```bash
npm run dev
```
El servidor backend Express y la aplicación cliente Vite iniciarán en `http://localhost:3000` (o el puerto configurado).

---

## 📜 Scripts Disponibles

En el directorio del proyecto puedes ejecutar:

- `npm run dev`: Inicia el servidor de desarrollo (backend Express + frontend Vite) con recarga en vivo.
- `npm run build`: Compila la aplicación frontend y empaqueta el servidor Express en `dist/`.
- `npm run start`: Ejecuta la versión de producción compilada desde `dist/server.cjs`.
- `npm run lint`: Ejecuta la verificación estática de tipos de TypeScript sin emitir código.
- `npm run clean`: Limpia la carpeta de distribución `dist/`.

---

## 🏛️ Estructura del Proyecto

```text
tallerPro/
├── src/
│   ├── components/            # Componentes de la UI
│   │   ├── ClientesView.tsx         # Gestión de clientes
│   │   ├── DashboardView.tsx        # Panel de métricas y gráficos KPI
│   │   ├── DiagnosticoWorkbench.tsx # Mesa de trabajo para diagnósticos
│   │   ├── Header.tsx               # Barra de navegación y selector de rol
│   │   ├── InventarioView.tsx       # Módulo de inventario y stock
│   │   ├── RecepcionModal.tsx       # Modal para alta de equipos
│   │   ├── SeguimientoModal.tsx     # Consulta de ticket para el cliente
│   │   ├── ServiciosView.tsx        # Catálogo de servicios técnicos
│   │   └── TicketPrintModal.tsx     # Impresión POS y vista previa de tickets
│   ├── lib/                   # Funciones utilitarias y métricas
│   │   ├── barcodeUtils.tsx         # Generador de códigos QR / Barcode SVG
│   │   ├── chartUtils.tsx           # Componentes de gráficos SVG nativos
│   │   └── dashboardMetrics.ts      # Funciones puras para cálculo de KPIs
│   ├── types/                 # Interfaces y definiciones de TypeScript
│   │   └── index.ts                 # Modelo de datos (Equipos, Órdenes, Clientes, etc.)
│   ├── App.tsx                # Componente principal y controlador de estado
│   ├── main.tsx               # Punto de entrada React
│   └── index.css              # Estilos globales y tokens Dark Glassmorphism
├── db.ts                      # Configuración e inicialización de la BD SQLite (sql.js)
├── server.ts                  # Servidor Express API y endpoints REST
├── vite.config.ts             # Configuración de Vite
├── tsconfig.json              # Configuración de TypeScript
└── package.json               # Dependencias y scripts
```

---

## 👥 Roles de Usuario

El sistema cuenta con un selector de perfil dinámico para simular y ejecutar flujos según la responsabilidad del operador:

| Rol | Icono | Funciones Permitidas |
|---|---|---|
| **Recepción** | 👤 `UserCheck` | Alta de equipos, entrega de tickets de recepción, cobro de órdenes y consulta rápida. |
| **Técnico** | 🛠️ `Wrench` | Mesa de diagnóstico, actualización de estados de reparación, adición de repuestos y servicios a la cotización. |
| **Administrador** | 🛡️ `ShieldCheck` | Acceso completo al Dashboard de Métricas, control total de Inventario, Catálogo de Servicios y Clientes. |

---

## 📄 Licencia

Este proyecto se distribuye bajo la licencia MIT. Consulta el archivo `LICENSE` para más detalles.

<div align="center">

Desarrollado con ❤️ para la optimización y modernización de talleres de servicio técnico.

</div>
