package com.irving.pos.reporte;

import com.irving.pos.venta.Venta;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

// Repositorio de solo lectura: no hereda save() ni delete()
public interface ReporteRepository extends Repository<Venta, Long> {

    @Query("""
            select new com.irving.pos.reporte.VentaDiaResponse(
                cast(v.fecha as LocalDate), count(v), sum(v.total), sum(v.iva))
            from Venta v
            where v.fecha >= :inicio and v.fecha < :fin
            group by cast(v.fecha as LocalDate)
            order by cast(v.fecha as LocalDate)
            """)
    List<VentaDiaResponse> ventasPorDia(@Param("inicio") LocalDateTime inicio,
                                        @Param("fin") LocalDateTime fin);

    @Query("""
            select new com.irving.pos.reporte.VentaCajeroResponse(
                v.cajero.nombre, count(v), sum(v.total))
            from Venta v
            where v.fecha >= :inicio and v.fecha < :fin
            group by v.cajero.id, v.cajero.nombre
            order by sum(v.total) desc
            """)
    List<VentaCajeroResponse> ventasPorCajero(@Param("inicio") LocalDateTime inicio,
                                              @Param("fin") LocalDateTime fin);
}
