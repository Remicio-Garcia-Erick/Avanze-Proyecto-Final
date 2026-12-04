package com.urbanstyle.controller;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.service.ProductoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/productos")
public class AdminProductoController {

    private final ProductoService productoService;

    public AdminProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @PostMapping
    public ResponseEntity<Producto> crearProducto(@RequestBody Producto producto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.guardar(producto));
    }

    @PostMapping("/lote")
    public ResponseEntity<List<Producto>> crearProductosEnLote(@RequestBody List<Producto> productos) {
        List<Producto> guardados = productoService.guardarEnLote(productos);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardados);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Producto> actualizarProducto(@PathVariable Integer id, @RequestBody Producto producto) {
        return ResponseEntity.ok(productoService.actualizar(id, producto));
    }

    @PatchMapping("/{id}/aprobar")
    public ResponseEntity<Producto> aprobarProducto(
            @PathVariable Integer id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        Producto actual = productoService.buscarPorId(id);
        String estado = (body != null && body.get("estado") != null && !body.get("estado").isBlank())
            ? body.get("estado").toUpperCase()
            : "APROBADO";
        actual.setEstadoAprobacion(estado);
        return ResponseEntity.ok(productoService.guardar(actual));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarProducto(@PathVariable Integer id) {
        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}