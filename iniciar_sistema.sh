#!/bin/bash

echo "==================================="
echo " SAMY EL HELADERO - SISTEMA INICIO"
echo "==================================="
echo

echo "Verificando dependencias..."
echo

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js no está instalado"
    echo "Por favor instala Node.js desde: https://nodejs.org/"
    exit 1
fi

echo "Node.js: OK"
echo

# Verificar si PostgreSQL está corriendo
if ! command -v pg_isready &> /dev/null; then
    echo "ADVERTENCIA: PostgreSQL no está disponible"
    echo "Asegúrate de que PostgreSQL esté instalado y ejecutándose"
    echo
else
    pg_isready
    if [ $? -ne 0 ]; then
        echo "ADVERTENCIA: PostgreSQL no está corriendo"
        echo
    fi
fi

echo "Iniciando Backend..."
cd backend
gnome-terminal --title="Backend - Samy El Heladero" -- bash -c "npm run dev; exec bash" 2>/dev/null || \
xterm -title "Backend - Samy El Heladero" -e "npm run dev; bash" 2>/dev/null || \
terminal --title="Backend - Samy El Heladero" -e "npm run dev; bash" 2>/dev/null || \
(npm run dev &)

cd ..

echo "Esperando 5 segundos para que el backend inicie..."
sleep 5

echo "Iniciando Frontend..."
cd frontend
gnome-terminal --title="Frontend - Samy El Heladero" -- bash -c "npm start; exec bash" 2>/dev/null || \
xterm -title "Frontend - Samy El Heladero" -e "npm start; bash" 2>/dev/null || \
terminal --title="Frontend - Samy El Heladero" -e "npm start; bash" 2>/dev/null || \
(npm start &)

echo
echo "¡Listo! El sistema se está iniciando..."
echo
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo
echo "Presiona Enter para continuar..."
read
