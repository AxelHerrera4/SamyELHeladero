# 🍦 Samy El Heladero - Sistema de Gestión

Sistema completo de gestión para heladerías desarrollado con React, Node.js y PostgreSQL. Permite gestionar productos, ventas, inversiones, gastos y generar reportes financieros completos.

## ✨ Características

- **Gestión de Productos**: CRUD completo de helados con imágenes, precios, stock y categorías
- **Sistema de Ventas**: Procesamiento de ventas con carrito de compras y control de inventario
- **Control de Inversiones**: Registro de inversiones diarias con descripciones
- **Gestión de Gastos**: Categorización y seguimiento de gastos operativos
- **Reportes Financieros**: Análisis completo de ganancias, productos más vendidos y tendencias
- **Dashboard Interactivo**: Vista general del negocio con métricas importantes
- **Diseño Responsive**: Optimizado para dispositivos móviles y desktop
- **Interfaz Moderna**: Diseño atractivo y fácil de usar

## 🛠️ Tecnologías Utilizadas

### Backend
- Node.js + Express
- PostgreSQL
- Multer (manejo de archivos)
- bcryptjs + JWT (próximamente para autenticación)

### Frontend
- React 18
- React Router DOM
- Axios
- Lucide React (iconos)
- React Hot Toast (notificaciones)

## 📋 Requisitos Previos

- Node.js (v16 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

## 🚀 Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/AxelHerrera4/SamyELHeladero.git
cd SamyELHeladero
```

### 2. Configurar la Base de Datos

1. Crear una base de datos PostgreSQL:
```sql
CREATE DATABASE heladeria_db;
```

2. Crear un usuario (opcional):
```sql
CREATE USER heladeria_user WITH PASSWORD 'tu_password';
GRANT ALL PRIVILEGES ON DATABASE heladeria_db TO heladeria_user;
```

### 3. Configurar el Backend

```bash
cd backend
npm install
```

Crear archivo `.env` basado en `.env.example`:
```bash
cp .env.example .env
```

Editar `.env` con tus datos:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=heladeria_db
DB_USER=tu_usuario
DB_PASSWORD=tu_password
JWT_SECRET=tu_jwt_secret_muy_seguro_aqui
```

Inicializar la base de datos:
```bash
npm run init-db
```

### 4. Configurar el Frontend

```bash
cd ../frontend
npm install
```

## 🎯 Uso

### Iniciar el Backend
```bash
cd backend
npm run dev
```
El servidor estará disponible en `http://localhost:5000`

### Iniciar el Frontend
```bash
cd frontend
npm start
```
La aplicación estará disponible en `http://localhost:3000`

## 📱 Funcionalidades Principales

### Dashboard
- Resumen de ventas del día
- Total de productos y stock
- Ganancias del mes
- Alertas de stock bajo
- Productos más vendidos

### Productos
- Crear, editar y eliminar productos
- Subir imágenes de productos
- Control de stock automático
- Categorización por tipo de helado
- Búsqueda y filtros

### Ventas
- Carrito de compras intuitivo
- Control automático de inventario
- Histórico de ventas
- Detalles de cada venta
- Filtros por fecha

### Inversiones
- Registro de inversiones diarias
- Categorización y descripción
- Histórico por períodos
- Totales automáticos

### Gastos
- Gestión de gastos operativos
- Categorización automática
- Análisis por categorías
- Control de gastos mensuales

### Reportes
- Reporte de ganancias por período
- Análisis de productos más vendidos
- Ventas diarias detalladas
- Exportación de reportes
- Métricas de rendimiento

## 🗂️ Estructura del Proyecto

```
SamyELHeladero/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── routes/
│   │   ├── productos.js
│   │   ├── ventas.js
│   │   ├── inversiones.js
│   │   ├── gastos.js
│   │   └── reportes.js
│   ├── scripts/
│   │   └── initDatabase.js
│   ├── uploads/
│   │   └── productos/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.js
│   └── package.json
└── README.md
```

## 🔧 API Endpoints

### Productos
- `GET /api/productos` - Obtener todos los productos
- `POST /api/productos` - Crear producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

### Ventas
- `GET /api/ventas` - Obtener ventas
- `POST /api/ventas` - Crear venta
- `GET /api/ventas/:id` - Detalle de venta
- `DELETE /api/ventas/:id` - Eliminar venta

### Inversiones
- `GET /api/inversiones` - Obtener inversiones
- `POST /api/inversiones` - Crear inversión
- `PUT /api/inversiones/:id` - Actualizar inversión
- `DELETE /api/inversiones/:id` - Eliminar inversión

### Gastos
- `GET /api/gastos` - Obtener gastos
- `POST /api/gastos` - Crear gasto
- `PUT /api/gastos/:id` - Actualizar gasto
- `DELETE /api/gastos/:id` - Eliminar gasto

### Reportes
- `GET /api/reportes/dashboard` - Dashboard general
- `GET /api/reportes/ganancias` - Reporte de ganancias
- `GET /api/reportes/ventas-diarias` - Ventas por día
- `GET /api/reportes/productos-vendidos` - Productos más vendidos

## 🔮 Próximas Funcionalidades

- Sistema de autenticación de usuarios
- Roles y permisos
- Clientes frecuentes y loyalty program
- Notificaciones push
- Integración con sistemas de pago
- App móvil nativa
- Backup automático de datos
- Multi-sucursal

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

**Axel Herrera**
- GitHub: [@AxelHerrera4](https://github.com/AxelHerrera4)

## 🙏 Agradecimientos

- Lucide React por los iconos
- React Hot Toast por las notificaciones
- La comunidad de React y Node.js

---

¡Hecho con ❤️ para Samy El Heladero! 🍦