package com.urbanstyle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "pago")
public class Pago {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pago")
    private Integer id;
    @Column(name = "metodo_pago")
    private String metodoPago;
    @Column(name = "fecha_pago")
    private java.time.LocalDate fechaPago;
    @Column(name = "monto")
    private Double monto;
    @Column(name = "estado_pago")
    private Boolean estadoPago;
    @Column(name = "id_pedido")
    private Integer idPedido;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getMetodoPago() {
        return metodoPago;
    }

    public void setMetodoPago(String value) {
        this.metodoPago = value;
    }

    public java.time.LocalDate getFechaPago() {
        return fechaPago;
    }

    public void setFechaPago(java.time.LocalDate value) {
        this.fechaPago = value;
    }

    public Double getMonto() {
        return monto;
    }

    public void setMonto(Double value) {
        this.monto = value;
    }

    public Boolean getEstadoPago() {
        return estadoPago;
    }

    public void setEstadoPago(Boolean value) {
        this.estadoPago = value;
    }

    public Integer getIdPedido() {
        return idPedido;
    }

    public void setIdPedido(Integer value) {
        this.idPedido = value;
    }
}
