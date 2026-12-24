package com.irving.pos.reporte;

import com.irving.pos.caja.CajaRepository;
import com.irving.pos.caja.CajaResponse;
import com.irving.pos.caja.EstadoCaja;
import com.irving.pos.comun.ReglaNegocioException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReporteService {

    private static final long MAXIMO_DIAS = 366;

    private final ReporteRepository reporteRepository;
    private final CajaRepository cajaRepository;

    @Transactional(readOnly = true)
    public ResumenVentasResponse ventas(LocalDate desde, LocalDate hasta) {
        validarRango(desde, hasta);
        LocalDateTime inicio = desde.atStartOfDay();
        LocalDateTime fin = hasta.plusDays(1).atStartOfDay();   // intervalo [inicio, fin)

        List<VentaDiaResponse> porDia = reporteRepository.ventasPorDia(inicio, fin);
        List<VentaCajeroResponse> porCajero = reporteRepository.ventasPorCajero(inicio, fin);

        long cantidad = porDia.stream().mapToLong(VentaDiaResponse::cantidadVentas).sum();
        BigDecimal total = porDia.stream().map(VentaDiaResponse::total).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal iva = porDia.stream().map(VentaDiaResponse::iva).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal promedio = cantidad == 0
                ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(cantidad), 2, RoundingMode.HALF_UP);

        return new ResumenVentasResponse(desde, hasta, cantidad, total, iva, promedio, porDia, porCajero);
    }

    @Transactional(readOnly = true)
    public List<CajaResponse> cajasCerradas(LocalDate desde, LocalDate hasta) {
        validarRango(desde, hasta);
        return cajaRepository.buscarCerradas(EstadoCaja.CERRADA,
                        desde.atStartOfDay(), hasta.plusDays(1).atStartOfDay())
                .stream()
                .map(c -> CajaResponse.desde(c, c.getCantidadVentas(), c.getTotalVentas()))
                .toList();
    }

    private void validarRango(LocalDate desde, LocalDate hasta) {
        if (desde.isAfter(hasta)) {
            throw new ReglaNegocioException("La fecha 'desde' no puede ser posterior a 'hasta'");
        }
        if (ChronoUnit.DAYS.between(desde, hasta) >= MAXIMO_DIAS) {
            throw new ReglaNegocioException("El rango máximo del reporte es de " + MAXIMO_DIAS + " días");
        }
    }
}
