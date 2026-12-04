package com.urbanstyle.controller;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.service.ProductoService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*")
public class ProductoController {

    private final ProductoService productoService;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @GetMapping
    public List<Producto> listarProductos() {
        return productoService.listarTodos();
    }

    @GetMapping("/ofertas")
    public List<Producto> listarOfertas() {
        return productoService.listarOfertas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtenerProducto(@PathVariable Integer id) {
        return ResponseEntity.ok(productoService.buscarPorId(id));
    }

    @GetMapping("/exportar-excel")
    public ResponseEntity<byte[]> exportarExcel() throws IOException {
        byte[] archivo = productoService.exportarExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=reporte_productos_urbanstyle.xlsx")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(archivo);
    }

    @PostMapping(value = "/upload-imagen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> subirImagen(@RequestParam("archivo") MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Debes seleccionar una imagen"));
        }

        String contentType = archivo.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().body(Map.of("error", "El archivo debe ser una imagen valida"));
        }

        try {
            Path carpetaDestino = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(carpetaDestino);

            String original = StringUtils.cleanPath(
                    archivo.getOriginalFilename() != null ? archivo.getOriginalFilename() : "prenda.jpg"
            );
            String extension = "";
            int punto = original.lastIndexOf('.');
            if (punto >= 0) {
                extension = original.substring(punto).toLowerCase();
            }

            String nombreArchivo = UUID.randomUUID().toString() + extension;
            Path rutaDestino = carpetaDestino.resolve(nombreArchivo).normalize();

            if (!rutaDestino.startsWith(carpetaDestino)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Ruta de archivo invalida"));
            }

            Files.copy(archivo.getInputStream(), rutaDestino, StandardCopyOption.REPLACE_EXISTING);

            return ResponseEntity.ok(Map.of("url", "/uploads/" + nombreArchivo));
        } catch (IOException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo guardar la imagen en el servidor"));
        }
    }

    @PostMapping
    public ResponseEntity<Producto> crearProducto(@RequestBody Producto producto) {
        Producto guardado = productoService.guardar(producto);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @PostMapping("/lote")
    public ResponseEntity<List<Producto>> crearLote(@RequestBody List<Producto> productos) {
        List<Producto> guardados = productoService.guardarEnLote(productos);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardados);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Producto> actualizarProducto(@PathVariable Integer id, @RequestBody Producto datos) {
        Producto actualizado = productoService.actualizar(id, datos);
        return ResponseEntity.ok(actualizado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarProducto(@PathVariable Integer id) {
        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}