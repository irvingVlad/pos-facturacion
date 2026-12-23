package com.irving.pos.producto;

import java.math.BigDecimal;

public record ProductoResponse(
        Long id,
        String codigoBarras,
        String nombre,
        BigDecimal precio,
        Integer stock,
        Boolean activo
) {
    public static ProductoResponse desde(Producto p) {
        return new ProductoResponse(
                p.getId(), p.getCodigoBarras(), p.getNombre(),
                p.getPrecio(), p.getStock(), p.getActivo());
    }
}
