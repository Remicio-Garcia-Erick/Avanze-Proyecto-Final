package com.urbanstyle.repository;

import com.urbanstyle.entity.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByCorreoUsuarioIgnoreCaseOrderByFechaPedidoDesc(String correoUsuario);
    List<Pedido> findAllByOrderByFechaPedidoDesc();
}