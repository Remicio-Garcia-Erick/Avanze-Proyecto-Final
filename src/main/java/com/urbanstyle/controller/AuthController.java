package com.urbanstyle.controller;

import com.urbanstyle.dto.AuthDtos.*;
import com.urbanstyle.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService service;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(
            UsuarioService service,
            SecurityContextRepository securityContextRepository
    ) {
        this.service = service;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/registro")
    public Respuesta registro(@Valid @RequestBody Registro r) {
        return service.registrar(r);
    }

    @PostMapping("/login")
    public Respuesta login(
            @Valid @RequestBody Login l,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        Respuesta usuario = service.ingresar(l);

        request.getSession(true);
        request.changeSessionId();

        securityContextRepository.saveContext(
                SecurityContextHolder.getContext(),
                request,
                response
        );

        return usuario;
    }
}
