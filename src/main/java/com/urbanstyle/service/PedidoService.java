package com.urbanstyle.service;

import com.urbanstyle.dto.PedidoRequest;
import com.urbanstyle.entity.DetallePedido;
import com.urbanstyle.entity.Pedido;
import com.urbanstyle.entity.Producto;
import com.urbanstyle.repository.PedidoRepository;
import com.urbanstyle.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;

    public PedidoService(PedidoRepository pedidoRepository, ProductoRepository productoRepository) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional
    public Pedido crearPedido(PedidoRequest request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new RuntimeException("El pedido debe contener al menos un producto.");
        }

        Pedido pedido = new Pedido();
        pedido.setIdUsuario(request.getIdUsuario());
        pedido.setCorreoUsuario(request.getCorreoUsuario());
        pedido.setNombreEnvio(request.getNombreEnvio());
        pedido.setDireccionEnvio(request.getDireccionEnvio());
        pedido.setTelefonoEnvio(request.getTelefonoEnvio());
        pedido.setMetodoPago(request.getMetodoPago() != null ? request.getMetodoPago() : "YAPE");
        pedido.setReferenciaPago(request.getReferenciaPago());
        pedido.setEstado("CONFIRMADO");

        BigDecimal totalCalculado = BigDecimal.ZERO;

        for (PedidoRequest.DetalleItemRequest itemReq : request.getDetalles()) {
            Integer idProd = itemReq.getIdProducto() != null ? itemReq.getIdProducto().intValue() : null;
            int cantidad = itemReq.getCantidad() != null && itemReq.getCantidad() > 0 ? itemReq.getCantidad() : 1;

            Producto producto = productoRepository.findById(idProd)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + idProd));

            int stockActual = producto.getStock() != null ? producto.getStock() : 0;
            if (stockActual < cantidad) {
                throw new RuntimeException("Stock insuficiente para " + producto.getNombreProducto());
            }

            producto.setStock(stockActual - cantidad);
            productoRepository.save(producto);

            BigDecimal precioUnit = itemReq.getPrecioUnitario() != null ? itemReq.getPrecioUnitario() : producto.getPrecio();

            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setIdProducto(producto.getId() != null ? producto.getId().longValue() : null);
            detalle.setNombreProducto(producto.getNombreProducto());
            detalle.setCantidad(cantidad);
            detalle.setPrecioUnitario(precioUnit);

            pedido.getDetalles().add(detalle);
            totalCalculado = totalCalculado.add(precioUnit.multiply(BigDecimal.valueOf(cantidad)));
        }

        pedido.setTotal(request.getTotal() != null ? request.getTotal() : totalCalculado);
        return pedidoRepository.save(pedido);
    }

    public List<Pedido> listarPedidos(String correo) {
        if (correo != null && !correo.isBlank()) {
            return pedidoRepository.findByCorreoUsuarioIgnoreCaseOrderByFechaPedidoDesc(correo.trim());
        }
        return pedidoRepository.findAllByOrderByFechaPedidoDesc();
    }
}