package com.irving.pos.venta;

import java.math.BigDecimal;

public record DetalleVentaResponse(
        String producto,
        BigDecimal precioUnitario,
        Integer cantidad,
        BigDecimal subtotal
) {
    public static DetalleVentaResponse desde(DetalleVenta d) {
        return new DetalleVentaResponse(
                d.getNombreProducto(), d.getPrecioUnitario(), d.getCantidad(), d.getSubtotal());
    }
}