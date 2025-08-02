# Guía rápida para cambiar a SQLite

## Si no quieres instalar PostgreSQL, puedes usar SQLite:

### Paso 1: Instalar SQLite
```bash
cd backend
npm install sqlite3
```

### Paso 2: Cambiar la configuración
Renombra los archivos:
- `database.js` → `database-postgres.js` (backup)
- `database-sqlite.js` → `database.js`

### Paso 3: Ya está listo
```bash
npm run dev
```

SQLite creará automáticamente un archivo `heladeria.db` con todas las tablas.

## Ventajas de cada opción:

### PostgreSQL:
✅ Mejor para producción
✅ Más robusto
✅ Mejor rendimiento
❌ Requiere instalación

### SQLite:
✅ No requiere instalación
✅ Archivo único portable
✅ Perfecto para desarrollo
❌ Menos robusto para muchos usuarios
