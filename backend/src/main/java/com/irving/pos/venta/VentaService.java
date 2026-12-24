package com.irving.pos.venta;

import com.irving.pos.caja.Caja;
import com.irving.pos.caja.CajaRepository;
import com.irving.pos.caja.EstadoCaja;
import com.irving.pos.comun.RecursoNoEncontradoException;
import com.irving.pos.comun.ReglaNegocioException;
import com.irving.pos.producto.Producto;
import com.irving.pos.producto.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VentaService {

    // Los precios incluyen IVA (13 %): subtotal = total / 1.13
    private static final BigDecimal FACTOR_IVA = new BigDecimal("1.13");

    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;
    private final CajaRepository cajaRepository;
    private final CorrelativoRepository correlativoRepository;

    @Transactional
    public VentaResponse registrar(VentaRequest request, String username) {
        Caja caja = cajaRepository.findByCajeroUsernameAndEstado(username, EstadoCaja.ABIERTA)
                .orElseThrow(() -> new ReglaNegocioException("Debe abrir caja antes de vender"));

        // Si el mismo producto viene dos veces en el carrito, se suman las cantidades
        Map<Long, Integer> cantidades = new LinkedHashMap<>();
        for (ItemVentaRequest item : request.items()) {
            cantidades.merge(item.productoId(), item.cantidad(), Integer::sum);
        }

        Venta venta = new Venta();
        venta.setCaja(caja);
        venta.setCajero(caja.getCajero());
        BigDecimal total = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entrada : cantidades.entrySet()) {
            Producto producto = productoRepository.findById(entrada.getKey())
                    .filter(Producto::getActivo)
                    .orElseThrow(() -> new RecursoNoEncontradoException(
                            "No existe un producto activo con id " + entrada.getKey()));

            int cantidad = entrada.getValue();
            if (producto.getStock() < cantidad) {
                throw new ReglaNegocioException("Stock insuficiente para " + producto.getNombre()
                        + ": disponible " + producto.getStock() + ", solicitado " + cantidad);
            }
            producto.setStock(producto.getStock() - cantidad);

            DetalleVenta detalle = new DetalleVenta();
            detalle.setProducto(producto);
            detalle.setNombreProducto(producto.getNombre());
            detalle.setPrecioUnitario(producto.getPrecio());
            detalle.setCantidad(cantidad);
            detalle.setSubtotal(producto.getPrecio().multiply(BigDecimal.valueOf(cantidad)));
            venta.agregarDetalle(detalle);

            total = total.add(detalle.getSubtotal());
        }

        if (request.efectivoRecibido().compareTo(total) < 0) {
            throw new ReglaNegocioException("Efectivo insuficiente: total $" + total
                    + ", recibido $" + request.efectivoRecibido());
        }

        // El número se asigna al final, cuando la venta ya pasó todas las validaciones
        Correlativo correlativo = correlativoRepository.bloquearPorSerie("T")
                .orElseThrow(() -> new IllegalStateException("No existe el correlativo de tickets"));
        correlativo.setUltimoNumero(correlativo.getUltimoNumero() + 1);
        venta.setNumero(String.format("T-%06d", correlativo.getUltimoNumero()));

        BigDecimal subtotal = total.divide(FACTOR_IVA, 2, RoundingMode.HALF_UP);
        venta.setTotal(total);
        venta.setSubtotal(subtotal);
        venta.setIva(total.subtract(subtotal));
        venta.setEfectivoRecibido(request.efectivoRecibido());
        venta.setCambio(request.efectivoRecibido().subtract(total));

        return VentaResponse.desde(ventaRepository.save(venta));
    }

    @Transactional(readOnly = true)
    public VentaResponse obtener(Long id) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la venta con id " + id));
        return VentaResponse.desde(venta);
    }
}