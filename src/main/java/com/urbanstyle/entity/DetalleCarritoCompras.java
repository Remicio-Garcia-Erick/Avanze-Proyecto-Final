package com.urbanstyle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "detalle_carrito_compras")
public class DetalleCarritoCompras {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_detalle_carrito_compras")
    private Integer id;
    @Column(name = "precio_unitario")
    private Double precioUnitario;
    @Column(name = "cantidad")
    private Integer cantidad;
    @Column(name = "id_carrito")
    private Integer idCarrito;
    @Column(name = "id_producto")
    private Integer idProducto;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Double getPrecioUnitario() {
        return precioUnitario;
    }

    public void setPrecioUnitario(Double value) {
        this.precioUnitario = value;
    }

    public Integer getCantidad() {
        return cantidad;
    }

    public void setCantidad(Integer value) {
        this.cantidad = value;
    }

    public Integer getIdCarrito() {
        return idCarrito;
    }

    public void setIdCarrito(Integer value) {
        this.idCarrito = value;
    }

    public Integer getIdProducto() {
        return idProducto;
    }

    public void setIdProducto(Integer value) {
        this.idProducto = value;
    }
}
