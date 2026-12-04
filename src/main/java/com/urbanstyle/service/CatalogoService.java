package com.urbanstyle.service;

import com.urbanstyle.entity.Producto;
import com.urbanstyle.repository.ProductoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class CatalogoService {

    private static final Logger log = LoggerFactory.getLogger(CatalogoService.class);
    private final Path carpetaUploads = Paths.get("uploads/productos");
    private final ProductoRepository productoRepository;

    public CatalogoService(ProductoRepository productoRepository) {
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
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));
    }

    public String guardarArchivoImagen(MultipartFile archivo) throws IOException {
        if (archivo == null || archivo.isEmpty()) {
            return null;
        }
        Files.createDirectories(carpetaUploads);
        String nombreOriginal = archivo.getOriginalFilename();
        String base = StringUtils.hasText(nombreOriginal) ? Path.of(nombreOriginal).getFileName().toString() : "imagen.png";
        String limpio = base.replaceAll("[^a-zA-Z0-9._-]", "_");
        String nombreFinal = UUID.randomUUID() + "_" + limpio;
        Path destino = carpetaUploads.resolve(nombreFinal);
        Files.copy(archivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);
        log.info("Imagen guardada en {}", destino);
        return "/uploads/productos/" + nombreFinal;
    }

    public Producto guardar(Producto producto, MultipartFile archivoImagen) throws IOException {
        String ruta = guardarArchivoImagen(archivoImagen);
        if (ruta != null) {
            producto.setImagen(ruta);
        } else if (!StringUtils.hasText(producto.getImagen())) {
            producto.setImagen("/Imagenes/hombre.png");
        }
        if (producto.getStock() == null || producto.getStock() < 0) {
            producto.setStock(0);
        }
        if (producto.getEnOferta() == null) {
            producto.setEnOferta(false);
        }
        return productoRepository.save(producto);
    }

    public Producto actualizar(Integer id, Producto datos, MultipartFile archivoImagen) throws IOException {
        Producto existente = productoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));
        existente.setNombreProducto(datos.getNombreProducto());
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());
        existente.setStock(datos.getStock());
        existente.setIdCategoria(datos.getIdCategoria());
        existente.setNombreCategoria(datos.getNombreCategoria());
        existente.setTiendaGamarra(datos.getTiendaGamarra());
        existente.setTipo(datos.getTipo());
        if (datos.getEnOferta() != null) {
            existente.setEnOferta(datos.getEnOferta());
        }
        String ruta = guardarArchivoImagen(archivoImagen);
        if (ruta != null) {
            existente.setImagen(ruta);
        } else if (StringUtils.hasText(datos.getImagen())) {
            existente.setImagen(datos.getImagen());
        }
        return productoRepository.save(existente);
    }

    public void eliminar(Integer id) {
        productoRepository.deleteById(id);
    }
}