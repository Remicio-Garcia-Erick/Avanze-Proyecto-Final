package com.urbanstyle.config;

import com.urbanstyle.entity.Usuario;
import com.urbanstyle.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner cargarUsuariosIniciales(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            crearUsuarioSiNoExiste(
                usuarioRepository,
                passwordEncoder,
                "Administrador UrbanStyle",
                "admin@urbanstyle.pe",
                "Admin1234*",
                "ADMIN"
            );

            crearUsuarioSiNoExiste(
                usuarioRepository,
                passwordEncoder,
                "Cliente UrbanStyle",
                "cliente@urbanstyle.pe",
                "Cliente1234*",
                "CLIENTE"
            );
        };
    }

    private void crearUsuarioSiNoExiste(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            String nombre,
            String correo,
            String clavePlana,
            String rol
    ) {
        boolean existe = usuarioRepository.findAll().stream()
                .anyMatch(u -> correo.equalsIgnoreCase(u.getCorreo()));

        if (!existe) {
            Usuario u = new Usuario();
            u.setNombre(nombre);
            u.setCorreo(correo);
            u.setPassword(passwordEncoder.encode(clavePlana));
            u.setRol(rol);
            usuarioRepository.save(u);
        }
    }
}