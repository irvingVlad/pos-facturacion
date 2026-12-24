package com.irving.pos.config;

import com.irving.pos.usuario.Rol;
import com.irving.pos.usuario.Usuario;
import com.irving.pos.usuario.UsuarioRepository;
import com.irving.pos.venta.Correlativo;
import com.irving.pos.venta.CorrelativoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DatosIniciales implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final CorrelativoRepository correlativoRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            Usuario admin = new Usuario();
            admin.setUsername("admin");
            admin.setNombre("Administrador");
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRol(Rol.ADMIN);
            usuarioRepository.save(admin);
            log.info("Usuario administrador inicial creado: admin");
        }

        if (!correlativoRepository.existsById("T")) {
            correlativoRepository.save(new Correlativo("T", 0L));
            log.info("Correlativo de tickets creado: serie T");
        }
    }
}