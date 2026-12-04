package com.urbanstyle.service;

import com.urbanstyle.entity.Usuario;
import com.urbanstyle.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Usuario registrar(Usuario usuario) {
        if (usuario.getCorreo() == null || usuario.getCorreo().isBlank()) {
            throw new IllegalArgumentException("El correo es obligatorio");
        }
        if (usuarioRepository.existsByCorreoIgnoreCase(usuario.getCorreo().trim())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        usuario.setCorreo(usuario.getCorreo().trim());
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        if (usuario.getRol() == null || usuario.getRol().isBlank()) {
            usuario.setRol("CLIENTE");
        }
        return usuarioRepository.save(usuario);
    }

    public Optional<Usuario> login(String correo, String password) {
        if (correo == null || password == null) {
            return Optional.empty();
        }
        return usuarioRepository.findByCorreoIgnoreCase(correo.trim())
            .filter(u -> passwordEncoder.matches(password, u.getPassword()));
    }
}