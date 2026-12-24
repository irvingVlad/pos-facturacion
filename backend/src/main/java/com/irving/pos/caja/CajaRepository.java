package com.irving.pos.caja;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CajaRepository extends JpaRepository<Caja, Long> {

    Optional<Caja> findByCajeroUsernameAndEstado(String username, EstadoCaja estado);

    boolean existsByCajeroUsernameAndEstado(String username, EstadoCaja estado);

    // join fetch: trae el cajero en la misma consulta (evita el problema N+1)
    @Query("""
            select c from Caja c join fetch c.cajero
            where c.estado = :estado and c.fechaCierre >= :inicio and c.fechaCierre < :fin
            order by c.fechaCierre desc
            """)
    List<Caja> buscarCerradas(@Param("estado") EstadoCaja estado,
                              @Param("inicio") LocalDateTime inicio,
                              @Param("fin") LocalDateTime fin);
}
