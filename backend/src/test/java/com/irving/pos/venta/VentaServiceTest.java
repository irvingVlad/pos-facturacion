package com.irving.pos.venta;

import com.irving.pos.caja.Caja;
import com.irving.pos.caja.CajaRepository;
import com.irving.pos.caja.EstadoCaja;
import com.irving.pos.comun.ReglaNegocioException;
import com.irving.pos.producto.Producto;
import com.irving.pos.producto.ProductoRepository;
import com.irving.pos.usuario.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VentaServiceTest {

    @Mock
    private VentaRepository ventaRepository;
    @Mock
    private ProductoRepository productoRepository;
    @Mock
    private CajaRepository cajaRepository;
    @Mock
    private CorrelativoRepository correlativoRepository;

    @InjectMocks
    private VentaService ventaService;

    private Producto arroz;
    private Producto aceite;
    private Caja caja;
    private Correlativo correlativo;

    @BeforeEach
    void preparar() {
        arroz = producto(1L, "Arroz 1 lb", "0.95", 50);
        aceite = producto(2L, "Aceite 750 ml", "2.50", 20);

        Usuario cajero = new Usuario();
        cajero.setUsername("cajero1");
        cajero.setNombre("Maria Lopez");

        caja = new Caja();
        caja.setId(1L);
        caja.setCajero(cajero);
        caja.setMontoInicial(new BigDecimal("20.00"));

        correlativo = new Correlativo("T", 0L);
    }

    @Test
    @DisplayName("Registra la venta: IVA incluido, cambio, descuento de stock y número de ticket")
    void registraVentaCompleta() {
        conCajaAbierta();
        conProductos(arroz, aceite);
        conCorrelativoYGuardado();

        VentaResponse venta = ventaService.registrar(
                solicitud("10.00", item(1L, 3), item(2L, 1)), "cajero1");

        assertThat(venta.total()).isEqualByComparingTo("5.35");
        assertThat(venta.subtotal()).isEqualByComparingTo("4.73");
        assertThat(venta.iva()).isEqualByComparingTo("0.62");
        assertThat(venta.cambio()).isEqualByComparingTo("4.65");
        assertThat(venta.numero()).isEqualTo("T-000001");
        assertThat(venta.cajero()).isEqualTo("Maria Lopez");
        assertThat(arroz.getStock()).isEqualTo(47);
        assertThat(aceite.getStock()).isEqualTo(19);
    }

    @Test
    @DisplayName("Suma las cantidades si el mismo producto viene dos veces y continúa el correlativo")
    void sumaProductoRepetidoYContinuaCorrelativo() {
        correlativo.setUltimoNumero(41L);
        conCajaAbierta();
        conProductos(arroz);
        conCorrelativoYGuardado();

        VentaResponse venta = ventaService.registrar(
                solicitud("10.00", item(1L, 2), item(1L, 3)), "cajero1");

        assertThat(venta.detalles()).hasSize(1);
        assertThat(venta.detalles().get(0).cantidad()).isEqualTo(5);
        assertThat(venta.total()).isEqualByComparingTo("4.75");
        assertThat(venta.numero()).isEqualTo("T-000042");
        assertThat(arroz.getStock()).isEqualTo(45);
        verify(productoRepository, times(1)).findById(1L);
    }

    @Test
    @DisplayName("Rechaza la venta si no hay stock suficiente y no consume número de ticket")
    void rechazaStockInsuficiente() {
        arroz.setStock(4);
        conCajaAbierta();
        conProductos(arroz);

        assertThatThrownBy(() -> ventaService.registrar(solicitud("100.00", item(1L, 5)), "cajero1"))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("Stock insuficiente");

        verify(ventaRepository, never()).save(any());
        verifyNoInteractions(correlativoRepository);
    }

    @Test
    @DisplayName("No permite vender sin caja abierta")
    void rechazaVentaSinCaja() {
        when(cajaRepository.findByCajeroUsernameAndEstado("cajero1", EstadoCaja.ABIERTA))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> ventaService.registrar(solicitud("10.00", item(1L, 1)), "cajero1"))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessage("Debe abrir caja antes de vender");

        verifyNoInteractions(productoRepository, ventaRepository, correlativoRepository);
    }

    @Test
    @DisplayName("Rechaza la venta si el efectivo no alcanza")
    void rechazaEfectivoInsuficiente() {
        conCajaAbierta();
        conProductos(arroz);

        assertThatThrownBy(() -> ventaService.registrar(solicitud("0.50", item(1L, 1)), "cajero1"))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("Efectivo insuficiente");

        verify(ventaRepository, never()).save(any());
        verifyNoInteractions(correlativoRepository);
    }

    // ---------- Ayudantes ----------

    private void conCajaAbierta() {
        when(cajaRepository.findByCajeroUsernameAndEstado("cajero1", EstadoCaja.ABIERTA))
                .thenReturn(Optional.of(caja));
    }

    private void conProductos(Producto... productos) {
        for (Producto p : productos) {
            when(productoRepository.findById(p.getId())).thenReturn(Optional.of(p));
        }
    }

    private void conCorrelativoYGuardado() {
        when(correlativoRepository.bloquearPorSerie("T")).thenReturn(Optional.of(correlativo));
        // save() devuelve la misma venta que recibe, como haría JPA
        when(ventaRepository.save(any(Venta.class))).thenAnswer(invocacion -> invocacion.getArgument(0));
    }

    private static Producto producto(Long id, String nombre, String precio, int stock) {
        Producto p = new Producto();
        p.setId(id);
        p.setCodigoBarras("741000" + id);
        p.setNombre(nombre);
        p.setPrecio(new BigDecimal(precio));
        p.setStock(stock);
        return p;
    }

    private static ItemVentaRequest item(Long productoId, int cantidad) {
        return new ItemVentaRequest(productoId, cantidad);
    }

    private static VentaRequest solicitud(String efectivo, ItemVentaRequest... items) {
        return new VentaRequest(List.of(items), new BigDecimal(efectivo));
    }
}