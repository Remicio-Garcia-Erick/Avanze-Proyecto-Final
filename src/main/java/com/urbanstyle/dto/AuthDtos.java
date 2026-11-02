package com.urbanstyle.dto;

import jakarta.validation.constraints.*;

public class AuthDtos {
    public record Registro(@NotBlank String nombre, @NotBlank String apellido, @NotBlank @Email String correo,
                           @NotBlank String contrasena, Integer telefono, String direccion) {
    }

    public record Login(@NotBlank @Email String correo, @NotBlank String contrasena) {
    }

    public record Respuesta(Integer id, String nombre, String apellido, String correo, String rol) {
    }
}
