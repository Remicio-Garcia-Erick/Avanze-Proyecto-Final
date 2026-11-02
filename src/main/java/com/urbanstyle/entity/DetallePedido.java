package com.urbanstyle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "detallepedido")
public class DetallePedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_detalle_pedido")
    private Integer id;
    @Column(name = "cantidad")
    private Integer cantidad;
    @Column(name = "precio_unitario")
    private Double precioUnitario;
    @Column(name = "subtotal")
    private java.math.BigDecimal subtotal;
    @Column(name = "id_pedido")
    private Integer idPedido;
    @Column(name = "id_producto")
    private Integer idProducto;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getCantidad() {
        return cantidad;
    }

    public void setCantidad(Integer value) {
        this.cantidad = value;
    }

    public Double getPrecioUnitario() {
        return precioUnitario;
    }

    public void setPrecioUnitario(Double value) {
        this.precioUnitario = value;
    }

    public java.math.BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(java.math.BigDecimal value) {
        this.subtotal = value;
    }

    public Integer getIdPedido() {
        return idPedido;
    }

    public void setIdPedido(Integer value) {
        this.idPedido = value;
    }

    public Integer getIdProducto() {
        return idProducto;
    }

    public void setIdProducto(Integer value) {
        this.idProducto = value;
    }
}
