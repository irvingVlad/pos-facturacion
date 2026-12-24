package com.irving.pos.auth;

import com.irving.pos.comun.CredencialesInvalidasException;
import com.irving.pos.usuario.Usuario;
import com.irving.pos.usuario.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByUsername(request.username().trim())
                .filter(Usuario::getActivo)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(CredencialesInvalidasException::new);

        return new LoginResponse(
                jwtService.generarToken(usuario),
                usuario.getUsername(),
                usuario.getNombre(),
                usuario.getRol().name());
    }
}