package com.irving.pos.producto;

import com.irving.pos.comun.ConflictoException;
import com.irving.pos.comun.RecursoNoEncontradoException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository repository;

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(String nombre) {
        List<Producto> productos = (nombre == null || nombre.isBlank())
                ? repository.findByActivoTrueOrderByNombre()
                : repository.findByActivoTrueAndNombreContainingIgnoreCaseOrderByNombre(nombre.trim());
        return productos.stream().map(ProductoResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse buscarPorCodigo(String codigoBarras) {
        Producto producto = repository.findByCodigoBarras(codigoBarras)
                .filter(Producto::getActivo)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe un producto activo con el código " + codigoBarras));
        return ProductoResponse.desde(producto);
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest request) {
        if (repository.existsByCodigoBarras(request.codigoBarras())) {
            throw new ConflictoException("Ya existe un producto con el código " + request.codigoBarras());
        }
        Producto producto = new Producto();
        aplicarDatos(producto, request);
        return ProductoResponse.desde(repository.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = obtener(id);
        if (repository.existsByCodigoBarrasAndIdNot(request.codigoBarras(), id)) {
            throw new ConflictoException("Ya existe otro producto con el código " + request.codigoBarras());
        }
        aplicarDatos(producto, request);
        return ProductoResponse.desde(producto);
    }

    @Transactional
    public void desactivar(Long id) {
        obtener(id).setActivo(false);
    }

    private Producto obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe el producto con id " + id));
    }

    private void aplicarDatos(Producto producto, ProductoRequest request) {
        producto.setCodigoBarras(request.codigoBarras().trim());
        producto.setNombre(request.nombre().trim());
        producto.setPrecio(request.precio());
        producto.setStock(request.stock());
    }
}