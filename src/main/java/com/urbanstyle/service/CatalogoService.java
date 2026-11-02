package com.urbanstyle.service;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CatalogoService {

    private final ProductoRepository repo;

    public CatalogoService(ProductoRepository repo) {
        this.repo = repo;
    }

    public List<Producto> listar() {
        return repo.findAll();
    }

    public Producto buscar(Integer id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Producto no encontrado"
                ));
    }

    public Producto agregar(Producto producto) {
        producto.setId(null);
        return repo.save(producto);
    }

    public Producto editar(Integer id, Producto datos) {
        Producto producto = buscar(id);

        producto.setNombreProducto(datos.getNombreProducto());
        producto.setDescripcion(datos.getDescripcion());
        producto.setPrecio(datos.getPrecio());
        producto.setStock(datos.getStock());
        producto.setImagen(datos.getImagen());
        producto.setIdCategoria(datos.getIdCategoria());
        producto.setIdTienda(datos.getIdTienda());
        producto.setEnOferta(datos.getEnOferta());

        return repo.save(producto);
    }

    public void eliminar(Integer id) {
        Producto producto = buscar(id);
        repo.delete(producto);
    }
}