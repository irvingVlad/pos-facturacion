package com.irving.pos.reporte;

import java.math.BigDecimal;

public record VentaCajeroResponse(
        String cajero,
        Long cantidadVentas,
        BigDecimal total
) {}
