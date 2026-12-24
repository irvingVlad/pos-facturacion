package com.irving.pos.caja;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CerrarCajaRequest(

        @NotNull(message = "El efectivo contado es obligatorio")
        @DecimalMin(value = "0.00", message = "El efectivo contado no puede ser negativo")
        @Digits(integer = 10, fraction = 2, message = "El monto admite máximo 2 decimales")
        BigDecimal efectivoContado,

        @Size(max = 255, message = "La observación no puede superar 255 caracteres")
        String observacion
) {}
