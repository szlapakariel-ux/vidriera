from django.contrib import admin
from .models import Tienda, Producto

@admin.register(Tienda)
class TiendaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'subdominio', 'whatsapp')
    search_fields = ('nombre', 'subdominio')

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'tienda', 'precio', 'activo')
    list_filter = ('tienda', 'activo')
    search_fields = ('nombre', 'descripcion')
