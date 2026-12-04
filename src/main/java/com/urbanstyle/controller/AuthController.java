package com.urbanstyle.controller;

import com.urbanstyle.entity.Usuario;
import com.urbanstyle.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@RequestBody Map<String, String> body) {
        String correo = body.getOrDefault("correo", body.getOrDefault("email", "")).trim();
        String password = body.getOrDefault("password", body.getOrDefault("contraseña", ""));
        String nombre = body.getOrDefault("nombre", "").trim();
        String apellido = body.getOrDefault("apellido", "").trim();
        String telefono = body.getOrDefault("telefono", "").trim();
        String direccion = body.getOrDefault("direccion", "").trim();

        if (correo.isBlank() || password.isBlank() || nombre.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Completa nombre, correo y contraseña."));
        }

        if (usuarioRepository.existsByCorreoIgnoreCase(correo)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", "El correo ya está registrado."));
        }

        Usuario nuevo = new Usuario();
        nuevo.setNombre(nombre);
        nuevo.setApellido(apellido);
        nuevo.setCorreo(correo);
        nuevo.setPassword(passwordEncoder.encode(password));
        nuevo.setTelefono(telefono);
        nuevo.setDireccion(direccion);
        nuevo.setRol("CLIENTE");

        Usuario guardado = usuarioRepository.save(nuevo);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapearUsuario(guardado));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String correo = body.getOrDefault("correo", body.getOrDefault("email", "")).trim();
        String password = body.getOrDefault("password", body.getOrDefault("contraseña", ""));

        Optional<Usuario> opt = usuarioRepository.findByCorreoIgnoreCase(correo);
        if (opt.isEmpty() || !passwordEncoder.matches(password, opt.get().getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensaje", "Credenciales incorrectas."));
        }

        return ResponseEntity.ok(mapearUsuario(opt.get()));
    }

    private Map<String, Object> mapearUsuario(Usuario u) {
        Map<String, Object> res = new HashMap<>();
        res.put("id", u.getId());
        res.put("nombre", u.getNombre());
        res.put("apellido", u.getApellido() != null ? u.getApellido() : "");
        res.put("correo", u.getCorreo());
        res.put("telefono", u.getTelefono() != null ? u.getTelefono() : "");
        res.put("direccion", u.getDireccion() != null ? u.getDireccion() : "");
        res.put("rol", u.getRol());
        return res;
    }
}