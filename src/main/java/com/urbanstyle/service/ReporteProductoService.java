package com.urbanstyle.service;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.repository.ProductoRepository;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ReporteProductoService {

    private final ProductoRepository repository;

    public ReporteProductoService(ProductoRepository repository) {
        this.repository = repository;
    }

    public byte[] generarExcel() throws IOException {

        List<Producto> productos = repository.findAll();

        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream salida = new ByteArrayOutputStream()) {

            Sheet hoja = workbook.createSheet("Productos");

            String[] encabezados = {
                    "ID", "Producto", "Descripción",
                    "Categoría ID", "Tienda ID",
                    "Precio", "Stock", "Estado"
            };

            Row encabezado = hoja.createRow(0);

            CellStyle estiloEncabezado = workbook.createCellStyle();
            Font fuente = workbook.createFont();
            fuente.setBold(true);
            estiloEncabezado.setFont(fuente);

            for (int i = 0; i < encabezados.length; i++) {
                Cell celda = encabezado.createCell(i);
                celda.setCellValue(encabezados[i]);
                celda.setCellStyle(estiloEncabezado);
            }

            int fila = 1;

            for (Producto p : productos) {

                Row row = hoja.createRow(fila++);

                row.createCell(0).setCellValue(
                        p.getId() == null ? 0 : p.getId()
                );

                row.createCell(1).setCellValue(
                        p.getNombreProducto() == null
                                ? "" : p.getNombreProducto()
                );

                row.createCell(2).setCellValue(
                        p.getDescripcion() == null
                                ? "" : p.getDescripcion()
                );

                row.createCell(3).setCellValue(
                        p.getIdCategoria() == null
                                ? 0 : p.getIdCategoria()
                );

                row.createCell(4).setCellValue(
                        p.getIdTienda() == null
                                ? 0 : p.getIdTienda()
                );

                row.createCell(5).setCellValue(
                        p.getPrecio() == null
                                ? 0 : p.getPrecio()
                );

                int stock = p.getStock() == null
                        ? 0 : p.getStock();

                row.createCell(6).setCellValue(stock);

                row.createCell(7).setCellValue(
                        stock > 0 ? "Disponible" : "Agotado"
                );
            }

            hoja.setAutoFilter(
                    new org.apache.poi.ss.util.CellRangeAddress(
                            0, Math.max(0, fila - 1), 0, 7
                    )
            );

            hoja.createFreezePane(0, 1);

            for (int i = 0; i < encabezados.length; i++) {
                hoja.autoSizeColumn(i);
            }

            workbook.write(salida);

            return salida.toByteArray();
        }
    }
}