package com.irving.pos.caja;

import com.irving.pos.comun.ConflictoException;
import com.irving.pos.usuario.Usuario;
import com.irving.pos.usuario.UsuarioRepository;
import com.irving.pos.venta.VentaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CajaServiceTest {

    @Mock
    private CajaRepository cajaRepository;
    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private VentaRepository ventaRepository;

    @InjectMocks
    private CajaService cajaService;

    private Caja caja;

    @BeforeEach
    void preparar() {
        Usuario cajero = new Usuario();
        cajero.setUsername("cajero1");
        cajero.setNombre("Maria Lopez");

        caja = new Caja();
        caja.setId(1L);
        caja.setCajero(cajero);
        caja.setMontoInicial(new BigDecimal("20.00"));
    }

    // Fondo $20 + ventas $6.30 = $26.30 esperado
    @ParameterizedTest(name = "contado ${0} → diferencia {1} ({2})")
    @CsvSource({
            "26.30,  0.00, CUADRA",
            "26.00, -0.30, FALTANTE",
            "27.00,  0.70, SOBRANTE"
    })
    @DisplayName("El cierre calcula el arqueo: esperado = fondo + ventas, diferencia = contado - esperado")
    void cierreCalculaArqueo(String contado, String diferencia, String resultado) {
        when(cajaRepository.findByCajeroUsernameAndEstado("cajero1", EstadoCaja.ABIERTA))
                .thenReturn(Optional.of(caja));
        when(ventaRepository.sumarTotalPorCaja(caja)).thenReturn(new BigDecimal("6.30"));
        when(ventaRepository.countByCaja(caja)).thenReturn(2L);

        CajaResponse cerrada = cajaService.cerrar(
                new CerrarCajaRequest(new BigDecimal(contado), null), "cajero1");

        assertThat(cerrada.estado()).isEqualTo(EstadoCaja.CERRADA);
        assertThat(cerrada.cantidadVentas()).isEqualTo(2);
        assertThat(cerrada.efectivoEsperado()).isEqualByComparingTo("26.30");
        assertThat(cerrada.diferencia()).isEqualByComparingTo(diferencia);
        assertThat(cerrada.resultado()).isEqualTo(resultado);
        assertThat(caja.getFechaCierre()).isNotNull();
    }

    @Test
    @DisplayName("Una caja sin ventas espera solo el fondo inicial (sum() de SQL devuelve null)")
    void cierreSinVentas() {
        when(cajaRepository.findByCajeroUsernameAndEstado("cajero1", EstadoCaja.ABIERTA))
                .thenReturn(Optional.of(caja));
        // Sin configurar ventaRepository: el mock devuelve null en sumarTotalPorCaja y 0 en countByCaja

        CajaResponse cerrada = cajaService.cerrar(
                new CerrarCajaRequest(new BigDecimal("20.00"), null), "cajero1");

        assertThat(cerrada.totalVentas()).isEqualByComparingTo("0");
        assertThat(cerrada.efectivoEsperado()).isEqualByComparingTo("20.00");
        assertThat(cerrada.resultado()).isEqualTo("CUADRA");
    }

    @Test
    @DisplayName("No permite abrir una segunda caja si ya tiene una abierta")
    void rechazaSegundaCaja() {
        when(cajaRepository.existsByCajeroUsernameAndEstado("cajero1", EstadoCaja.ABIERTA))
                .thenReturn(true);

        assertThatThrownBy(() -> cajaService.abrir(new AbrirCajaRequest(new BigDecimal("20.00")), "cajero1"))
                .isInstanceOf(ConflictoException.class);

        verify(cajaRepository, never()).save(any());
        verifyNoInteractions(usuarioRepository);
    }
}
