package com.urbanstyle.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/",
                    "/index.html",
                    "/Paginas/**",
                    "/CSS/**",
                    "/JavaScript/**",
                    "/imagenes/**",
                    "/api/auth/**",
                    "/api/productos/**",
                    "/api/catalogo/**",
                    "/api/pedidos/**",
                    "/api/entregas/**",
                    "/api/reportes/**"
                ).permitAll()
                .requestMatchers(HttpMethod.POST, "/api/admin/**").permitAll()
                .requestMatchers(HttpMethod.PUT, "/api/admin/**").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/api/admin/**").permitAll()
                .anyRequest().permitAll()
            )
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable());

        return http.build();
    }
}