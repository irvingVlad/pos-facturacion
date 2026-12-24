package com.irving.pos.caja;

import com.irving.pos.comun.ConflictoException;
import com.irving.pos.comun.CredencialesInvalidasException;
import com.irving.pos.comun.ReglaNegocioException;
import com.irving.pos.usuario.Usuario;
import com.irving.pos.usuario.UsuarioRepository;
import com.irving.pos.venta.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CajaService {

    private final CajaRepository cajaRepository;
    private final UsuarioRepository usuarioRepository;
    private final VentaRepository ventaRepository;

    @Transactional
    public CajaResponse abrir(AbrirCajaRequest request, String username) {
        if (cajaRepository.existsByCajeroUsernameAndEstado(username, EstadoCaja.ABIERTA)) {
            throw new ConflictoException("Ya tiene una caja abierta. Ciérrela antes de abrir otra.");
        }
        Usuario cajero = usuarioRepository.findByUsername(username)
                .filter(Usuario::getActivo)
                .orElseThrow(CredencialesInvalidasException::new);

        Caja caja = new Caja();
        caja.setCajero(cajero);
        caja.setMontoInicial(request.montoInicial());
        return construirRespuesta(cajaRepository.save(caja));
    }

    @Transactional(readOnly = true)
    public CajaResponse actual(String username) {
        return construirRespuesta(obtenerAbierta(username));
    }

    @Transactional
    public CajaResponse cerrar(CerrarCajaRequest request, String username) {
        Caja caja = obtenerAbierta(username);

        BigDecimal totalVentas = totalVentas(caja);
        BigDecimal esperado = caja.getMontoInicial().add(totalVentas);

        caja.setCantidadVentas((int) ventaRepository.countByCaja(caja));
        caja.setTotalVentas(totalVentas);
        caja.setEfectivoEsperado(esperado);
        caja.setEfectivoContado(request.efectivoContado());
        caja.setDiferencia(request.efectivoContado().subtract(esperado));
        caja.setObservacion(request.observacion());
        caja.setFechaCierre(LocalDateTime.now());
        caja.setEstado(EstadoCaja.CERRADA);

        return construirRespuesta(caja);
    }

    private Caja obtenerAbierta(String username) {
        return cajaRepository.findByCajeroUsernameAndEstado(username, EstadoCaja.ABIERTA)
                .orElseThrow(() -> new ReglaNegocioException("No tiene una caja abierta"));
    }

    private BigDecimal totalVentas(Caja caja) {
        return Objects.requireNonNullElse(ventaRepository.sumarTotalPorCaja(caja), BigDecimal.ZERO);
    }

    private CajaResponse construirRespuesta(Caja caja) {
        if (caja.getEstado() == EstadoCaja.CERRADA) {
            // Caja cerrada: se usan los valores guardados al cerrar
            return CajaResponse.desde(caja, caja.getCantidadVentas(), caja.getTotalVentas());
        }
        // Caja abierta: los totales se calculan en vivo
        return CajaResponse.desde(caja, (int) ventaRepository.countByCaja(caja), totalVentas(caja));
    }
}