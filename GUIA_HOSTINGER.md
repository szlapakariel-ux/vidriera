# Guía de Despliegue en Hostinger (Python App)

Este proyecto está preparado para ser desplegado en Hostinger utilizando la función **Python App** del cPanel (o hPanel).

## 1. Preparación en Hostinger

1.  Ingresa a tu panel de control de Hostinger.
2.  Busca la sección **Python App** (o "Setup Python App").
3.  **Crear Nueva Aplicación**:
    *   **Python Version**: Selecciona la versión más reciente recomendada (ej. 3.9 o superior).
    *   **Application root**: Escribe el nombre de la carpeta donde subirás los archivos (ej: `vidriera_digital`).
    *   **Application URL**: Selecciona tu dominio/subdominio.
    *   **Application startup file**: Escribe `passenger_wsgi.py`.
    *   **Application Entry point**: Escribe `application`.
4.  Haz clic en **Create**.

## 2. Subida de Archivos

1.  Usa el **Administrador de Archivos** o **FTP**.
2.  Navega a la carpeta que definiste como `Application root` (ej: `vidriera_digital`).
3.  Sube **TODOS** los archivos de este proyecto, **EXCEPTO**:
    *   La carpeta `venv/` (se creará allá).
    *   La carpeta `.git/`.
    *   La carpeta `__pycache__/`.
    *   El archivo `db.sqlite3` (a menos que quieras subir tus datos locales, pero es mejor iniciar limpio).
    *   El archivo `.env` (lo crearemos manualmente allá por seguridad).

## 3. Configuración del Entorno (Variables)

1.  En la misma carpeta del servidor, crea un archivo llamado `.env` y pega el siguiente contenido (generando una nueva clave secreta):

```env
SECRET_KEY='tu-clave-secreta-muy-larga-y-aleatoria-aqui'
DEBUG=False
ALLOWED_HOSTS=tudominio.com,www.tudominio.com
```

*Nota: Asegúrate de poner tu dominio real en ALLOWED_HOSTS.*

## 4. Instalación de Dependencias

1.  Vuelve a la sección **Python App** en Hostinger.
2.  En el campo "Configuration files", escribe `requirements.txt` y dale "Add".
3.  Haz clic en el botón **Run Pip Install** y espera a que termine.

## 5. Configuración Final (SSH / Terminal)

Para crear la base de datos y recolectar archivos estáticos, necesitas acceso a la terminal (SSH) o usar la terminal virtual del panel si la tiene.

1.  Ingresa al entorno virtual (el comando te lo muestra la pantalla de Python App arriba, algo como `source /home/usuario/virtualenv/vidriera_digital/3.9/bin/activate`).
2.  Ejecuta las migraciones:
    ```bash
    python manage.py migrate
    ```
3.  Recolecta los archivos estáticos:
    ```bash
    python manage.py collectstatic
    ```
4.  Crea un superusuario:
    ```bash
    python manage.py createsuperuser
    ```

## 6. Reiniciar

1.  Vuelve a **Python App** y haz clic en **Restart**.

¡Tu aplicación debería estar en línea!
