# Arquitectura del Sistema

## Base de Datos (PostgreSQL)
Modelo Multi-Tenant Lógico (Row-Level Multi-tenancy).

### Entity-Relationship
1. **Tienda (Tenant)**
   - `id`: PK
   - `nombre`: string (Ej: "Cuchillería Don Juan")
   - `slug`: string (unique, para la URL, ej: "donjuan")
   - `whatsapp`: string (Número internacional, ej: 54911...)
   - `alias_cbu`: string (Para el pago)
   - `logo_url`: string

2. **Producto**
   - `id`: PK
   - `tienda_id`: FK -> Tienda
   - `nombre`: string
   - `descripcion`: text
   - `precio`: decimal
   - `imagen_url`: string
   - `activo`: boolean

## Stack Tecnológico
- **Backend**: Django (Python). Framework robusto, seguro y rápido.
- **Frontend**: Django Templates + Tailwind CSS (CDN para simplicidad en deploy, o Build process si es necesario, nos mantendremos en CDN/Static simple para máxima performance y 'setup de un tirón').
- **DB**: PostgreSQL.
- **Deploy**: Hostinger (VPS o App Platform) via Git.

## Seguridad
- `SECRET_KEY` y credenciales de DB vía variables de entorno.
- `DEBUG=False` en producción.
