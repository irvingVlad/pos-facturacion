package com.irving.pos.reporte;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record ResumenVentasResponse(
        LocalDate desde,
        LocalDate hasta,
        long cantidadVentas,
        BigDecimal totalVendido,
        BigDecimal totalIva,
        BigDecimal ticketPromedio,
        List<VentaDiaResponse> porDia,
        List<VentaCajeroResponse> porCajero
) {}