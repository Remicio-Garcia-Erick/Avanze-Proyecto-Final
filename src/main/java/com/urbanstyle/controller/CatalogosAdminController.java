package com.urbanstyle.controller;

import com.urbanstyle.entity.Categoria;
import com.urbanstyle.entity.Tienda;
import com.urbanstyle.repository.CategoriaRepository;
import com.urbanstyle.repository.TiendaRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogosAdminController {

    private final CategoriaRepository categorias;
    private final TiendaRepository tiendas;

    public CatalogosAdminController(
            CategoriaRepository categorias,
            TiendaRepository tiendas) {
        this.categorias = categorias;
        this.tiendas = tiendas;
    }

    @GetMapping("/categorias")
    public List<Categoria> listarCategorias() {
        return categorias.findAll();
    }

    @GetMapping("/tiendas")
    public List<Tienda> listarTiendas() {
        return tiendas.findAll();
    }

    @PostMapping("/admin/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    public Categoria crearCategoria(@RequestBody Categoria categoria) {
        return categorias.save(categoria);
    }

    @PostMapping("/admin/tiendas")
    @ResponseStatus(HttpStatus.CREATED)
    public Tienda crearTienda(@RequestBody Tienda tienda) {
        return tiendas.save(tienda);
    }
}