package com.urbanstyle.controller;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.service.CatalogoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/productos")
public class AdminProductoController {

    private final CatalogoService service;

    public AdminProductoController(CatalogoService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto agregar(@RequestBody Producto producto) {
        return service.agregar(producto);
    }

    @PutMapping("/{id}")
    public Producto editar(
            @PathVariable Integer id,
            @RequestBody Producto producto
    ) {
        return service.editar(id, producto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer id) {
        service.eliminar(id);
    }
}