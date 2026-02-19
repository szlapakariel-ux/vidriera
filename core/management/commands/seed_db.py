from django.core.management.base import BaseCommand
from core.models import Tienda, Producto

class Command(BaseCommand):
    help = 'Seeds the database with initial data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding data...')
        
        # Tienda
        # Actualizamos la tienda existente con el número correcto
        tienda, created = Tienda.objects.update_or_create(
            subdominio='cuchilleria',
            defaults={
                'nombre': 'Cuchillería Artesanal Argentina',
                'whatsapp': '5491122441216',  # Número REAL actualizado
                'alias_cbu': 'cuchillo.arte.mp',
                'logo_url': 'https://placehold.co/200x200/slate/white?text=CAA'
            }
        )

        # ... (Productos sin cambios en este paso, la tienda es la clave)
        
        # Para asegurarnos, imprimimos confirmación
        self.stdout.write(self.style.SUCCESS(f'TIENDA ACTUALIZADA: {tienda.nombre} -> WA: {tienda.whatsapp}'))
