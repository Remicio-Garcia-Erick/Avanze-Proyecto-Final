package com.urbanstyle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "entrega")
public class Entrega {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_entrega")
    private Integer id;
    @Column(name = "tipo_entrega")
    private String tipoEntrega;
    @Column(name = "tiempo_entrega")
    private java.time.LocalDate tiempoEntrega;
    @Column(name = "costo_entrega")
    private Double costoEntrega;
    @Column(name = "direccion_entrega")
    private String direccionEntrega;
    @Column(name = "estado_entrega")
    private Boolean estadoEntrega;
    @Column(name = "id_pedido")
    private Integer idPedido;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getTipoEntrega() {
        return tipoEntrega;
    }

    public void setTipoEntrega(String value) {
        this.tipoEntrega = value;
    }

    public java.time.LocalDate getTiempoEntrega() {
        return tiempoEntrega;
    }

    public void setTiempoEntrega(java.time.LocalDate value) {
        this.tiempoEntrega = value;
    }

    public Double getCostoEntrega() {
        return costoEntrega;
    }

    public void setCostoEntrega(Double value) {
        this.costoEntrega = value;
    }

    public String getDireccionEntrega() {
        return direccionEntrega;
    }

    public void setDireccionEntrega(String value) {
        this.direccionEntrega = value;
    }

    public Boolean getEstadoEntrega() {
        return estadoEntrega;
    }

    public void setEstadoEntrega(Boolean value) {
        this.estadoEntrega = value;
    }

    public Integer getIdPedido() {
        return idPedido;
    }

    public void setIdPedido(Integer value) {
        this.idPedido = value;
    }
}
