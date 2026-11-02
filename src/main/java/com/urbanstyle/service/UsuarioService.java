package com.urbanstyle.service;

import com.urbanstyle.dto.AuthDtos.*;
import com.urbanstyle.entity.Usuario;
import com.urbanstyle.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository repo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UsuarioService(UsuarioRepository repo) {
        this.repo = repo;
    }

    public Respuesta registrar(Registro dto) {
        if (repo.existsByCorreo(dto.correo()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Correo ya registrado");
        
        Usuario u = new Usuario();
        u.setNombre(dto.nombre());
        u.setApellido(dto.apellido());
        u.setCorreo(dto.correo());
        u.setRol("CLIENTE");
        // Guardamos la contraseña encriptada por seguridad
        u.setContrasena(encoder.encode(dto.contrasena()));
        u.setTelefono(dto.telefono());
        u.setDireccion(dto.direccion());
        
        u = repo.save(u);
        return respuesta(u);
    }

    public Respuesta ingresar(Login dto) {
        Usuario u = repo.findByCorreo(dto.correo())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas"));

        boolean passwordValida = false;

        // Comprobamos si la contraseña en BD está encriptada con BCrypt o está en texto plano
        if (u.getContrasena().startsWith("$2a$") || u.getContrasena().startsWith("$2b$")) {
            passwordValida = encoder.matches(dto.contrasena(), u.getContrasena());
        } else {
            passwordValida = u.getContrasena().equals(dto.contrasena());
        }

        if (!passwordValida) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas");
        }

        return respuesta(u);
    }

    private Respuesta respuesta(Usuario u) {
        return new Respuesta(u.getId(), u.getNombre(), u.getApellido(), u.getCorreo(), u.getRol());
    }
}