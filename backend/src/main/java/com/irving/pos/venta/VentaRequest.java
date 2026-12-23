package com.irving.pos.venta;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public record VentaRequest(

        @NotEmpty(message = "La venta debe tener al menos un producto")
        List<@Valid ItemVentaRequest> items,

        @NotNull(message = "El efectivo recibido es obligatorio")
        @DecimalMin(value = "0.00", message = "El efectivo no puede ser negativo")
        BigDecimal efectivoRecibido
) {}
