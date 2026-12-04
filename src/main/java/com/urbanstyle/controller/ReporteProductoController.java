package com.urbanstyle.controller;

import com.urbanstyle.service.ReporteProductoService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

@RestController
@RequestMapping("/api/reportes/productos")
public class ReporteProductoController {

    private final ReporteProductoService service;

    public ReporteProductoController(ReporteProductoService service) {
        this.service = service;
    }

    @GetMapping("/excel")
    public ResponseEntity<byte[]> descargarExcel() throws IOException {
        byte[] archivo = service.generarExcel();
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=reporte_productos.xlsx")
            .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
            .body(archivo);
    }
}