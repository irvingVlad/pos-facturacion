package com.irving.pos.reporte;

import java.math.BigDecimal;
import java.time.LocalDate;

public record VentaDiaResponse(
        LocalDate fecha,
        Long cantidadVentas,
        BigDecimal total,
        BigDecimal iva
) {}
