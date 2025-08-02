# Instrucciones de Instalación y Configuración

## Configuración de PostgreSQL

### Windows
1. Descargar PostgreSQL desde: https://www.postgresql.org/download/windows/
2. Instalar siguiendo el asistente
3. Recordar la contraseña del usuario `postgres`
4. Abrir pgAdmin o usar línea de comandos

### MacOS
```bash
# Usando Homebrew
brew install postgresql
brew services start postgresql

# Crear usuario y base de datos
createdb heladeria_db
```

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb heladeria_db
```

## Configuración Paso a Paso

### 1. Preparar la Base de Datos
```sql
-- Conectar a PostgreSQL como superusuario
CREATE DATABASE heladeria_db;
CREATE USER heladeria_user WITH PASSWORD 'tu_password_seguro';
GRANT ALL PRIVILEGES ON DATABASE heladeria_db TO heladeria_user;
\q
```

### 2. Configurar Variables de Entorno
```bash
# En el directorio backend/
cp .env.example .env
# Editar .env con tus datos reales
```

### 3. Instalar Dependencias del Backend
```bash
cd backend
npm install
```

### 4. Inicializar Base de Datos
```bash
npm run init-db
```

### 5. Instalar Dependencias del Frontend
```bash
cd ../frontend
npm install
```

## Comandos Útiles

### Backend
```bash
# Desarrollo
npm run dev

# Producción
npm start

# Reinicializar base de datos
npm run init-db
```

### Frontend
```bash
# Desarrollo
npm start

# Construir para producción
npm run build

# Ejecutar tests
npm test
```

## Solución de Problemas Comunes

### Error de conexión a PostgreSQL
1. Verificar que PostgreSQL esté ejecutándose
2. Comprobar las credenciales en `.env`
3. Verificar que la base de datos existe

### Puerto ya en uso
```bash
# Encontrar proceso usando el puerto
netstat -ano | findstr :5000
# Matar el proceso (Windows)
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### Problemas con imágenes
1. Verificar que la carpeta `uploads/productos/` existe
2. Comprobar permisos de escritura
3. Verificar tamaño máximo de archivo (5MB)

## Configuración de Producción

### Variables de Entorno Adicionales
```env
NODE_ENV=production
API_URL=https://tu-dominio.com/api
```

### Nginx (Opcional)
```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    
    location / {
        proxy_pass http://localhost:3000;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
    }
}
```
