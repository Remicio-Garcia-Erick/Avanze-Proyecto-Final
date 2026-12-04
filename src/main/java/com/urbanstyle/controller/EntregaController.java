package com.urbanstyle.controller;

import com.urbanstyle.entity.SolicitudEntrega;
import com.urbanstyle.repository.SolicitudEntregaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/entregas")
public class EntregaController {

    private final SolicitudEntregaRepository solicitudEntregaRepository;

    public EntregaController(SolicitudEntregaRepository solicitudEntregaRepository) {
        this.solicitudEntregaRepository = solicitudEntregaRepository;
    }

    @PostMapping
    public ResponseEntity<?> registrarEntrega(@RequestBody SolicitudEntrega solicitud) {
        SolicitudEntrega guardada = solicitudEntregaRepository.save(solicitud);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "mensaje", "Solicitud de entrega registrada correctamente.",
            "id", guardada.getId()
        ));
    }
}