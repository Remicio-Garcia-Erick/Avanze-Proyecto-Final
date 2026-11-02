package com.urbanstyle.service;

import com.urbanstyle.entity.Pedido;
import com.urbanstyle.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    public Pedido guardarPedido(Pedido pedido) {
        return pedidoRepository.save(pedido);
    }

    public List<Pedido> obtenerPedidosPorCorreo(String correo) {
        return pedidoRepository.findByCorreoUsuario(correo);
    }
}