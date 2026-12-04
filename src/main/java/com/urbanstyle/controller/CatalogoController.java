package com.urbanstyle.controller;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.service.CatalogoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/catalogo")
public class CatalogoController {

    private final CatalogoService catalogoService;

    public CatalogoController(CatalogoService catalogoService) {
        this.catalogoService = catalogoService;
    }

    @GetMapping
    public List<Producto> listarCatalogo(
            @RequestParam(required = false) String buscar,
            @RequestParam(required = false) Integer idCategoria,
            @RequestParam(required = false) Double precioMin,
            @RequestParam(required = false) Double precioMax
    ) {
        return catalogoService.listarTodos().stream()
            .filter(p -> {
                if (buscar != null && !buscar.isBlank()) {
                    String q = buscar.toLowerCase().trim();
                    String nom = p.getNombreProducto() != null ? p.getNombreProducto().toLowerCase() : "";
                    String desc = p.getDescripcion() != null ? p.getDescripcion().toLowerCase() : "";
                    if (!nom.contains(q) && !desc.contains(q)) return false;
                }
                if (idCategoria != null && !idCategoria.equals(p.getIdCategoria())) {
                    return false;
                }
                double precio = p.getPrecio() != null ? p.getPrecio().doubleValue() : 0.0;
                if (precioMin != null && precio < precioMin) return false;
                if (precioMax != null && precio > precioMax) return false;
                return true;
            })
            .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtenerPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(catalogoService.buscarPorId(id));
    }
}