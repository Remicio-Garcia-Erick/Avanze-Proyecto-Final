package com.urbanstyle.service;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.repository.ProductoRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<Producto> listarTodos() {
        return productoRepository.findAll();
    }

    public List<Producto> listarOfertas() {
        return productoRepository.findByEnOfertaTrue();
    }

    public Producto buscarPorId(Integer id) {
        return productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado con ID: " + id));
    }

    public Producto guardar(Producto producto) {
        normalizarProducto(producto);
        return productoRepository.save(producto);
    }

    @Transactional
    public List<Producto> guardarEnLote(List<Producto> productos) {
        if (productos == null || productos.isEmpty()) {
            return List.of();
        }
        List<Producto> preparados = new ArrayList<>(productos.size());
        for (Producto p : productos) {
            normalizarProducto(p);
            preparados.add(p);
        }
        return productoRepository.saveAll(preparados);
    }

    public Producto actualizar(Integer id, Producto datos) {
        Producto existente = buscarPorId(id);
        existente.setNombreProducto(datos.getNombreProducto());
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());
        existente.setPrecioMayorista(datos.getPrecioMayorista());
        existente.setMinimoMayorista(datos.getMinimoMayorista());
        existente.setStock(datos.getStock());
        existente.setIdCategoria(datos.getIdCategoria());
        existente.setNombreCategoria(
            (datos.getNombreCategoria() != null && !datos.getNombreCategoria().isBlank())
                ? datos.getNombreCategoria()
                : resolverNombreCategoria(datos.getIdCategoria())
        );
        existente.setTipo(datos.getTipo());
        existente.setTallas(datos.getTallas());
        existente.setColores(datos.getColores());
        existente.setImagen(datos.getImagen());
        existente.setEnOferta(datos.getEnOferta() != null ? datos.getEnOferta() : false);
        existente.setTiendaGamarra(datos.getTiendaGamarra());
        existente.setMicroempresa(datos.getMicroempresa());
        if (datos.getEstadoAprobacion() != null && !datos.getEstadoAprobacion().isBlank()) {
            existente.setEstadoAprobacion(datos.getEstadoAprobacion());
        }
        normalizarProducto(existente);
        return productoRepository.save(existente);
    }

    public void eliminar(Integer id) {
        productoRepository.deleteById(id);
    }

    public byte[] exportarExcel() throws IOException {
        List<Producto> productos = listarTodos();

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Reporte Productos");

            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            String[] columnas = {
                "ID", "Producto", "Microempresa / Tienda", "Categoría", "Tipo",
                "Tallas", "Colores", "Precio (S/)", "Mayorista (S/)", "Stock", "Estado", "Aprobación"
            };
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < columnas.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(columnas[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (Producto p : productos) {
                Row row = sheet.createRow(rowNum++);
                String proveedor = (p.getMicroempresa() != null && !p.getMicroempresa().isBlank())
                    ? p.getMicroempresa()
                    : (p.getTiendaGamarra() != null ? p.getTiendaGamarra() : "Gamarra Central");
                row.createCell(0).setCellValue(p.getId() != null ? p.getId() : 0);
                row.createCell(1).setCellValue(p.getNombreProducto() != null ? p.getNombreProducto() : "");
                row.createCell(2).setCellValue(proveedor);
                row.createCell(3).setCellValue(p.getNombreCategoria() != null ? p.getNombreCategoria() : resolverNombreCategoria(p.getIdCategoria()));
                row.createCell(4).setCellValue(p.getTipo() != null ? p.getTipo() : "");
                row.createCell(5).setCellValue(p.getTallas() != null ? p.getTallas() : "S, M, L, XL");
                row.createCell(6).setCellValue(p.getColores() != null ? p.getColores() : "Negro, Blanco");
                row.createCell(7).setCellValue(p.getPrecio() != null ? p.getPrecio().doubleValue() : 0.0);
                row.createCell(8).setCellValue(p.getPrecioMayorista() != null ? p.getPrecioMayorista().doubleValue() : 0.0);
                int stockVal = p.getStock() != null ? p.getStock() : 0;
                row.createCell(9).setCellValue(stockVal);
                row.createCell(10).setCellValue(stockVal > 0 ? "Disponible" : "Agotado");
                row.createCell(11).setCellValue(p.getEstadoAprobacion() != null ? p.getEstadoAprobacion() : "APROBADO");
            }

            for (int i = 0; i < columnas.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        }
    }

    private void normalizarProducto(Producto p) {
        if (p.getNombreCategoria() == null || p.getNombreCategoria().isBlank()) {
            p.setNombreCategoria(resolverNombreCategoria(p.getIdCategoria()));
        }
        if (p.getTipo() == null || p.getTipo().isBlank()) {
            p.setTipo("Polo");
        }
        if (p.getTallas() == null || p.getTallas().isBlank()) {
            p.setTallas("S,M,L,XL");
        }
        if (p.getColores() == null || p.getColores().isBlank()) {
            p.setColores("Negro,Blanco,Azul");
        }
        if (p.getEnOferta() == null) {
            p.setEnOferta(false);
        }
        if (p.getStock() == null || p.getStock() < 0) {
            p.setStock(0);
        }
        if (p.getMinimoMayorista() == null || p.getMinimoMayorista() < 1) {
            p.setMinimoMayorista(12);
        }
        if (p.getPrecioMayorista() == null && p.getPrecio() != null) {
            p.setPrecioMayorista(p.getPrecio().multiply(BigDecimal.valueOf(0.80)));
        }
        if (p.getEstadoAprobacion() == null || p.getEstadoAprobacion().isBlank()) {
            p.setEstadoAprobacion("APROBADO");
        }
    }

    private String resolverNombreCategoria(Long idCategoria) {
        if (idCategoria == null) return "General";
        if (idCategoria == 1L) return "Hombre";
        if (idCategoria == 2L) return "Mujer";
        if (idCategoria == 3L) return "Niños";
        return "General";
    }
}