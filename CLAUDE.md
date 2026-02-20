# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Vidriera Digital** is a Django-based multi-tenant e-commerce platform designed for independent merchants (e.g., artisanal knife shops). Each merchant gets a branded storefront accessible via a unique subdomain slug. The core feature: customers browse products, add to cart, and request to purchase via WhatsApp with an auto-generated message. The platform applies a 20% wholesale discount automatically when cart quantity ≥ 10 items.

**Key principle**: Absolute simplicity. No user registration. No payment processing. Just products → cart → WhatsApp message.

## Technology Stack

- **Backend**: Django 4.2+ (Python)
- **Database**: PostgreSQL (production), SQLite (development)
- **Frontend**: Django templates + Tailwind CSS (CDN)
- **Static files**: WhiteNoise for efficient serving
- **Deployment**: Hostinger (Python App via cPanel/hPanel) or EasyPanel (Docker)

## Code Architecture

### High-Level Structure

```
vidriera_digital/          # Django project root
├── vidriera_digital/      # Project settings & config
│   ├── settings.py        # Core configuration (loaded from .env)
│   ├── urls.py            # URL routing (main app entry)
│   ├── wsgi.py            # WSGI app entry (production)
│   └── asgi.py            # ASGI app entry
├── core/                  # Main Django app
│   ├── models.py          # Tienda (merchant) & Producto models
│   ├── views.py           # Single view: home() with multi-tenant logic
│   ├── admin.py           # Django admin configuration
│   ├── bridge.py          # generar_link_whatsapp() utility function
│   ├── management/commands/
│   │   └── seed_db.py     # Seed script for test data
│   └── migrations/        # Database schema versions
├── templates/             # Django HTML templates (frontend)
├── static/                # CSS, JS, images (WhiteNoise serves these)
├── manage.py              # Django management script
├── passenger_wsgi.py      # Hostinger Passenger entry point
├── requirements.txt       # Python dependencies
└── .env                   # Environment variables (git-ignored)
```

### Database Schema

**Multi-tenant via Row-Level**: All data is scoped by Tienda (merchant).

**Tienda** (Merchant):
- `id`, `nombre`, `subdominio` (unique slug for URL), `whatsapp` (international format), `alias_cbu` (payment alias), `logo_url`

**Producto** (Product):
- `id`, `tienda` (FK), `nombre`, `descripcion`, `precio`, `imagen` (uploaded) or `imagen_url` (external), `activo` (soft delete)

### Key Business Logic

1. **URL Routing**: `/<subdominio>/` resolves to a specific Tienda via `core.views.home(subdominio)`.
2. **Cart & Discount**: Frontend JavaScript (in templates) manages cart state. When total qty ≥ 10, apply 20% discount.
3. **WhatsApp Link**: `core.bridge.generar_link_whatsapp()` builds the message with itemized list, total, and discount alert, then URL-encodes it into `https://wa.me/<number>?text=<message>`.

## Common Development Commands

### Local Setup

```bash
# 1. Create virtual environment (if not already done)
python -m venv venv

# 2. Activate it
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate  # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create .env file (copy from GUIA_EASYPANEL.md or use defaults)
echo "SECRET_KEY=django-insecure-dev-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1" > .env

# 5. Run migrations
python manage.py migrate

# 6. Seed test data
python manage.py seed_db

# 7. Create admin user
python manage.py createsuperuser

# 8. Run development server
python manage.py runserver
```

Visit `http://localhost:8000` for the storefront, `http://localhost:8000/admin/` for the admin panel.

### Running Tests

```bash
# Run all tests in core app
python manage.py test core

# Run specific test file
python manage.py test core.tests

# Run with verbose output
python manage.py test core -v 2
```

### Collecting Static Files (Production)

```bash
python manage.py collectstatic --noinput
```

This gathers CSS, JS, and images into `staticfiles/` for WhiteNoise to serve.

### Database Migrations

```bash
# Create new migration after model changes
python manage.py makemigrations

# Apply pending migrations
python manage.py migrate

# See migration history
python manage.py showmigrations core
```

### Admin Shell

```bash
python manage.py shell
# Then in shell:
from core.models import Tienda, Producto
tienda = Tienda.objects.first()
tienda.productos.all()
```

## Environment Variables

**Required**:
- `SECRET_KEY`: Long random string for Django session/CSRF (generate one for production)
- `DEBUG`: `True` (dev) or `False` (prod)
- `ALLOWED_HOSTS`: Comma-separated domains (e.g., `localhost,127.0.0.1` or `mitienda.com,www.mitienda.com`)

**Optional**:
- `DATABASE_URL`: PostgreSQL connection string. If not set, uses SQLite (`db.sqlite3`). Format: `postgres://user:password@localhost:5432/dbname`

`.env` file is git-ignored. Create it locally; on servers, set via deployment platform (Hostinger cPanel or EasyPanel environment tab).

## Deployment Guides

Two official guides exist:

1. **GUIA_HOSTINGER.md**: Python App on Hostinger cPanel/hPanel. Upload files via FTP/File Manager, run migrations via SSH, use Passenger as WSGI server.

2. **GUIA_EASYPANEL.md**: Docker-based deployment on EasyPanel. Push to GitHub, EasyPanel auto-detects `Dockerfile`, handles image build and container management. Includes persistent volume for `/app/media`.

For EasyPanel, a `Dockerfile` must exist in the root (not shown here but referenced in the guide).

## Key Files to Know

- **`core/models.py`**: Define new fields on Tienda or Producto here.
- **`core/views.py`**: Modify the home view for new pages or logic.
- **`core/admin.py`**: Customize what merchants see in the admin panel.
- **`core/bridge.py`**: The WhatsApp message generator. Modify to change message format or discount logic.
- **`vidriera_digital/settings.py`**: Django config. Rarely needs changes; most config is env-based.
- **`vidriera_digital/urls.py`**: Route definitions. Currently supports multi-tenant via `<slug:subdominio>`.

## Common Patterns & Gotchas

1. **No templates folder in glob results**: Templates are in `templates/` (at the project root or inside `core/`). They're not tracked in the glob patterns above, but they exist and are served by Django's template engine.

2. **Image uploads**: Producto has both `imagen` (uploaded) and `imagen_url` (external). Check which one the template displays.

3. **Multi-tenancy**: Always filter querysets by `tienda_id` to prevent data leakage. The `home` view already does this correctly.

4. **WhatsApp number format**: Must be international without `+` (e.g., `5491122441216` not `+54 9 1122441216`).

5. **Discount logic**: Currently in frontend (JavaScript in templates). Ensure cart total is calculated correctly before calling the WhatsApp link generator.

## Testing Notes

- Basic test file exists at `core/tests.py` but is mostly empty. Add tests here for new features.
- Use Django's `TestCase` class for database-backed tests.
- For WhatsApp link generation, mock the `generar_link_whatsapp()` function since it returns an external URL.
