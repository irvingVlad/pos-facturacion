package com.irving.pos.venta;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record VentaResponse(
        Long id,
        String numero,
        LocalDateTime fecha,
        String cajero,
        List<DetalleVentaResponse> detalles,
        BigDecimal subtotal,
        BigDecimal iva,
        BigDecimal total,
        BigDecimal efectivoRecibido,
        BigDecimal cambio
) {
    public static VentaResponse desde(Venta v) {
        return new VentaResponse(
                v.getId(), v.getNumero(),v.getFecha(), v.getCajero().getNombre(),
                v.getDetalles().stream().map(DetalleVentaResponse::desde).toList(),
                v.getSubtotal(), v.getIva(), v.getTotal(),
                v.getEfectivoRecibido(), v.getCambio());
    }
}

