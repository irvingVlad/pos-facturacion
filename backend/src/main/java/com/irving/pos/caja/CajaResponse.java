package com.irving.pos.caja;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CajaResponse(
        Long id,
        String cajero,
        EstadoCaja estado,
        LocalDateTime fechaApertura,
        LocalDateTime fechaCierre,
        BigDecimal montoInicial,
        Integer cantidadVentas,
        BigDecimal totalVentas,
        BigDecimal efectivoEsperado,
        BigDecimal efectivoContado,
        BigDecimal diferencia,
        String resultado,
        String observacion
) {
    public static CajaResponse desde(Caja c, int cantidadVentas, BigDecimal totalVentas) {
        BigDecimal esperado = c.getMontoInicial().add(totalVentas);
        return new CajaResponse(
                c.getId(), c.getCajero().getNombre(), c.getEstado(),
                c.getFechaApertura(), c.getFechaCierre(), c.getMontoInicial(),
                cantidadVentas, totalVentas, esperado,
                c.getEfectivoContado(), c.getDiferencia(),
                resultado(c.getDiferencia()), c.getObservacion());
    }

    private static String resultado(BigDecimal diferencia) {
        if (diferencia == null) return null;          // caja todavía abierta
        int signo = diferencia.signum();
        if (signo == 0) return "CUADRA";
        return signo > 0 ? "SOBRANTE" : "FALTANTE";
    }
}
