from django.shortcuts import render, get_object_or_404
from .models import Tienda

def home(request, subdominio=None):
    # Si no se pasa subdominio, tomamos el primero (para demo simple)
    # O podríamos redirigir a un landing page
    if subdominio:
        tienda = get_object_or_404(Tienda, subdominio=subdominio)
    else:
        tienda = Tienda.objects.first()
        if not tienda:
            # Fallback for empty DB
            return render(request, 'core/empty.html')

    productos = tienda.productos.filter(activo=True)
    
    context = {
        'tienda': tienda,
        'productos': productos,
    }
    return render(request, 'core/index.html', context)
