from django.db import models

class Tienda(models.Model):
    nombre = models.CharField(max_length=200)
    subdominio = models.SlugField(max_length=50, unique=True, help_text="Identificador único en la URL (ej: 'cuchilleria')")
    whatsapp = models.CharField(max_length=50, help_text="Formato internacional sin + (ej: 5491112345678)")
    alias_cbu = models.CharField(max_length=100, blank=True, help_text="Alias o CBU para visualizar en el checkout")
    logo_url = models.URLField(blank=True, null=True)

    def __str__(self):
        return self.nombre

class Producto(models.Model):
    tienda = models.ForeignKey(Tienda, on_delete=models.CASCADE, related_name='productos')
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True)
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    imagen = models.ImageField(upload_to='productos/', blank=True, null=True, help_text="Imagen del producto")
    imagen_url = models.URLField(blank=True, null=True, help_text="URL externa de la imagen (opcional)")
    activo = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.nombre} (${self.precio})"
