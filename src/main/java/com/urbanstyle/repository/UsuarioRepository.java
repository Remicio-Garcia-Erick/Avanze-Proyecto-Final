package com.urbanstyle.repository;
import com.urbanstyle.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
public interface UsuarioRepository extends JpaRepository<Usuario,Integer> { java.util.Optional<Usuario> findByCorreo(String correo); boolean existsByCorreo(String correo);}