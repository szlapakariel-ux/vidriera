echo "🚀 Iniciando despliegue de Vidriera Digital..."

# 1. Actualizar Código
git pull origin main

# 2. Entorno Virtual
if [ ! -d "venv" ]; then
    echo "📦 Creando entorno virtual..."
    python3 -m venv venv
fi
source venv/bin/activate

# 3. Dependencias
echo "📥 Instalando requerimientos..."
pip install --upgrade pip
pip install -r requirements.txt

# 4. Base de Datos
echo "🗄️ Aplicando migraciones..."
python manage.py migrate --noinput

# 5. Datos Iniciales (Demo Mode)
echo "🌱 Cargando productos iniciales..."
python manage.py seed_db

# 6. Archivos Estáticos
echo "📁 Recolectando archivos estáticos..."
python manage.py collectstatic --noinput

echo "✨ Despliegue finalizado exitosamente."
echo "🔗 Tu vidriera debería estar lista en el dominio configurado."
