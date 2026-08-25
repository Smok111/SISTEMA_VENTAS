# Sistema de Ventas

Un sistema de ventas moderno, rápido y altamente visual, construido para la gestión eficiente de negocios. Cuenta con un diseño premium (UI/UX) inspirado en temas oscuros, con efectos de "glassmorphism", animaciones interactivas y un rendimiento excepcional.

## 🚀 Características Principales

- **Punto de Venta (POS):** Interfaz fluida y rápida para el registro de ventas.
- **Gestión de Caja:** Control de apertura, cierres y movimientos diarios.
- **Inventario y Productos:** Administración detallada del stock.
- **Gestión de Clientes:** Módulo para la administración de clientes y consultas de datos (como DNI/RUC).
- **Reportes y Analíticas:** Gráficos estadísticos e informes exportables (PDF, Excel).
- **Autenticación y Roles:** Sistema de inicio de sesión seguro y gestión de usuarios.
- **Historial y Tareas:** Registro de transacciones y organizador de tareas.
- **Configuración:** Opciones generales del sistema y la empresa.

## 🛠️ Tecnologías Utilizadas

Este proyecto ha sido desarrollado utilizando las tecnologías y bibliotecas más modernas del ecosistema de JavaScript/TypeScript:

### Core
- **[Next.js](https://nextjs.org/)** (App Router) - Framework de React para producción.
- **[React](https://react.dev/)** - Librería para la construcción de interfaces de usuario.
- **[TypeScript](https://www.typescriptlang.org/)** - Tipado estático para código más robusto y escalable.

### Base de Datos y ORM
- **[Prisma ORM](https://www.prisma.io/)** - ORM moderno para Node.js y TypeScript.
- **[PostgreSQL](https://www.postgresql.org/)** - Sistema de base de datos relacional.
- **@prisma/adapter-pg** - Adaptador nativo para mayor eficiencia.

### Interfaz de Usuario y Animaciones (UI/UX)
- **CSS Vanilla (Módulos & Global)** - Estilizado personalizado, glassmorphism y diseño holográfico/sci-fi oscuro.
- **[Framer Motion](https://www.framer.com/motion/)** - Animaciones y transiciones de páginas fluidas e interactivas.
- **[Lucide React](https://lucide.dev/)** - Colección de iconos modernos y consistentes.

### Autenticación y Seguridad
- **[jose](https://github.com/panva/jose)** - Manejo eficiente y seguro de JSON Web Tokens (JWT).
- **[bcryptjs](https://github.com/dcodeIO/bcrypt.js)** - Cifrado seguro de contraseñas.

### Herramientas de Exportación y Reportes
- **[Recharts](https://recharts.org/)** - Gráficos y analíticas visuales basadas en React.
- **[jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)** - Generación de tickets y reportes en PDF.
- **[xlsx](https://sheetjs.com/)** - Exportación de datos a hojas de cálculo de Excel.
- **[jsBarcode](https://lindell.me/JsBarcode/)** - Generación de códigos de barras.

## 📦 Instalación y Uso

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/Smok111/SISTEMA_VENTAS.git
   cd SISTEMA_VENTAS
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar las variables de entorno**
   Crea o modifica el archivo `.env` en la raíz del proyecto para conectar la base de datos de PostgreSQL y configurar la firma JWT.

4. **Sincronizar base de datos**
   ```bash
   npx prisma db push
   ```

5. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---
*Desarrollado en 2026 // v3.0*
