package com.irving.pos.producto;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    Optional<Producto> findByCodigoBarras(String codigoBarras);

    boolean existsByCodigoBarras(String codigoBarras);

    boolean existsByCodigoBarrasAndIdNot(String codigoBarras, Long id);

    List<Producto> findByActivoTrueOrderByNombre();

    List<Producto> findByActivoTrueAndNombreContainingIgnoreCaseOrderByNombre(String nombre);
}
