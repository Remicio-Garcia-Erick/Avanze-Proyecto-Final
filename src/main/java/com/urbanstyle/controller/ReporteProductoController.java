package com.urbanstyle.controller;

import com.urbanstyle.service.ReporteProductoService;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

@RestController
@RequestMapping("/api/admin/reportes")
public class ReporteProductoController {

    private final ReporteProductoService service;

    public ReporteProductoController(ReporteProductoService service) {
        this.service = service;
    }

    @GetMapping("/productos/excel")
    public ResponseEntity<byte[]> exportarExcel() throws IOException {

        byte[] archivo = service.generarExcel();

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=reporte_productos.xlsx"
                )
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                ))
                .body(archivo);
    }
}