package com.irving.pos.venta;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CorrelativoRepository extends JpaRepository<Correlativo, String> {

    // SELECT ... FOR UPDATE: si dos cajeros venden a la vez, el segundo espera al primero
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Correlativo c where c.serie = :serie")
    Optional<Correlativo> bloquearPorSerie(@Param("serie") String serie);
}
