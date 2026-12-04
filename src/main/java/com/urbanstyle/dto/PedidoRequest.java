package com.urbanstyle.dto;

import java.math.BigDecimal;
import java.util.List;

public class PedidoRequest {
    private Long idUsuario;
    private Long usuarioId;
    private String correoUsuario;
    private String nombreEnvio;
    private String direccionEnvio;
    private String telefonoEnvio;
    private String metodoPago;
    private String referenciaPago;
    private BigDecimal total;
    private List<DetalleItemRequest> detalles;

    public static class DetalleItemRequest {
        private Long idProducto;
        private Long productoId;
        private Integer cantidad;
        private BigDecimal precioUnitario;

        public Long getIdProducto() { return idProducto != null ? idProducto : productoId; }
        public void setIdProducto(Long idProducto) { this.idProducto = idProducto; }

        public Long getProductoId() { return productoId; }
        public void setProductoId(Long productoId) { this.productoId = productoId; }

        public Integer getCantidad() { return cantidad; }
        public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }

        public BigDecimal getPrecioUnitario() { return precioUnitario; }
        public void setPrecioUnitario(BigDecimal precioUnitario) { this.precioUnitario = precioUnitario; }
    }

    public Long getIdUsuario() { return idUsuario != null ? idUsuario : usuarioId; }
    public void setIdUsuario(Long idUsuario) { this.idUsuario = idUsuario; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public String getCorreoUsuario() { return correoUsuario; }
    public void setCorreoUsuario(String correoUsuario) { this.correoUsuario = correoUsuario; }

    public String getNombreEnvio() { return nombreEnvio; }
    public void setNombreEnvio(String nombreEnvio) { this.nombreEnvio = nombreEnvio; }

    public String getDireccionEnvio() { return direccionEnvio; }
    public void setDireccionEnvio(String direccionEnvio) { this.direccionEnvio = direccionEnvio; }

    public String getTelefonoEnvio() { return telefonoEnvio; }
    public void setTelefonoEnvio(String telefonoEnvio) { this.telefonoEnvio = telefonoEnvio; }

    public String getMetodoPago() { return metodoPago; }
    public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }

    public String getReferenciaPago() { return referenciaPago; }
    public void setReferenciaPago(String referenciaPago) { this.referenciaPago = referenciaPago; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public List<DetalleItemRequest> getDetalles() { return detalles; }
    public void setDetalles(List<DetalleItemRequest> detalles) { this.detalles = detalles; }
}