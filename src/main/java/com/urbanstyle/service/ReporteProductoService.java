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

    private final ProductoRepository productoRepository;

    public ReporteProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public byte[] generarExcel() throws IOException {
        List<Producto> productos = productoRepository.findAll();

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Productos");

            CellStyle headerStyle = workbook.createCellStyle();
            Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);

            String[] headers = {"ID", "Producto", "Tienda / Galería", "Categoría", "Tipo", "Precio", "Stock", "Estado"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowIdx = 1;
            for (Producto p : productos) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(p.getId() != null ? p.getId() : 0);
                row.createCell(1).setCellValue(p.getNombreProducto() != null ? p.getNombreProducto() : "");
                row.createCell(2).setCellValue(p.getTiendaGamarra() != null ? p.getTiendaGamarra() : "Gamarra Central");
                row.createCell(3).setCellValue(p.getNombreCategoria() != null ? p.getNombreCategoria() : "");
                row.createCell(4).setCellValue(p.getTipo() != null ? p.getTipo() : "");
                row.createCell(5).setCellValue(p.getPrecio() != null ? p.getPrecio().doubleValue() : 0.0);
                int stock = p.getStock() != null ? p.getStock() : 0;
                row.createCell(6).setCellValue(stock);
                row.createCell(7).setCellValue(stock > 0 ? "Disponible" : "Agotado");
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        }
    }
}