package com.irving.pos.venta;

import com.irving.pos.caja.Caja;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface VentaRepository extends JpaRepository<Venta, Long> {

    long countByCaja(Caja caja);

    // Devuelve null si la caja no tiene ventas
    @Query("select sum(v.total) from Venta v where v.caja = :caja")
    BigDecimal sumarTotalPorCaja(@Param("caja") Caja caja);
}
