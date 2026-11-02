package com.urbanstyle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "carrito_compras")
public class CarritoCompras {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_carrito")
    private Integer id;
    @Column(name = "fecha_creacion")
    private java.time.LocalDate fechaCreacion;
    @Column(name = "estado")
    private Boolean estado;
    @Column(name = "id_usuario")
    private Integer idUsuario;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public java.time.LocalDate getFechaCreacion() {
        return fechaCreacion;
    }

    public void setFechaCreacion(java.time.LocalDate value) {
        this.fechaCreacion = value;
    }

    public Boolean getEstado() {
        return estado;
    }

    public void setEstado(Boolean value) {
        this.estado = value;
    }

    public Integer getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(Integer value) {
        this.idUsuario = value;
    }
}
