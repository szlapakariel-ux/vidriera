import urllib.parse

def generar_link_whatsapp(tienda, cliente_nombre, items, total_final, tiene_descuento):
    """
    Genera el link de WhatsApp con el mensaje codificado.
    items: lista de objetos/diccionarios con {nombre, precio, cantidad, subtotal}
    """
    
    lineas_detalle = []
    for item in items:
        # Asumimos que item es un dict o objeto con los atributos necesarios
        lineas_detalle.append(f"- {item['cantidad']}x {item['nombre']} (${item['subtotal']:,.0f})")
    
    detalle_str = "\n".join(lineas_detalle)
    
    alert_descuento = "🎉 *¡DESCUENTO MAYORISTA APLICADO! (20% OFF)* 🎉\n" if tiene_descuento else ""
    
    mensaje_base = (
        f"¡Nuevo Pedido! 🔪\n"
        f"Cliente: {cliente_nombre}\n\n"
        f"Detalle:\n{detalle_str}\n\n"
        f"TOTAL: ${total_final:,.0f}\n"
        f"{alert_descuento}\n"
        f"¿Me pasás tu Alias ({tienda.alias_cbu}) para pagar?"
    )
    
    mensaje_codificado = urllib.parse.quote(mensaje_base)
    url = f"https://wa.me/{tienda.whatsapp}?text={mensaje_codificado}"
    return url
