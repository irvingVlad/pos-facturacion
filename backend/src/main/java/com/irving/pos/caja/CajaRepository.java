package com.irving.pos.caja;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CajaRepository extends JpaRepository<Caja, Long> {

    Optional<Caja> findByCajeroUsernameAndEstado(String username, EstadoCaja estado);

    boolean existsByCajeroUsernameAndEstado(String username, EstadoCaja estado);
}
