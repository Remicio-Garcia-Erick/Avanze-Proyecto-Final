package com.urbanstyle.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "producto")
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_producto")
    private Integer id;
    
    @Column(name = "nombre_producto")
    private String nombreProducto;
    
    @Column(name = "descripcion")
    private String descripcion;
    
    @Column(name = "precio")
    private Double precio;
    
    @Column(name = "stock")
    private Integer stock;
    
    @Column(name = "imagen")
    private String imagen;
    
    @Column(name = "id_categoria")
    private Integer idCategoria;
    
    @Column(name = "id_tienda")
    private Integer idTienda;

    @Column(name = "en_oferta")
    private Boolean enOferta;

    // Campo de tipo agregado para que funcione el filtrado
    @Column(name = "tipo")
    private String tipo;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getNombreProducto() {
        return nombreProducto;
    }

    public void setNombreProducto(String value) {
        this.nombreProducto = value;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String value) {
        this.descripcion = value;
    }

    public Double getPrecio() {
        return precio;
    }

    public void setPrecio(Double value) {
        this.precio = value;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer value) {
        this.stock = value;
    }

    public String getImagen() {
        return imagen;
    }

    public void setImagen(String value) {
        this.imagen = value;
    }

    public Integer getIdCategoria() {
        return idCategoria;
    }

    public void setIdCategoria(Integer value) {
        this.idCategoria = value;
    }

    public Integer getIdTienda() {
        return idTienda;
    }

    public void setIdTienda(Integer value) {
        this.idTienda = value;
    }

    public Boolean getEnOferta() {
        return enOferta;
    }

    public void setEnOferta(Boolean enOferta) {
        this.enOferta = enOferta;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }
}