package com.irving.pos.usuario;

public record UsuarioResponse(
        Long id,
        String username,
        String nombre,
        Rol rol,
        Boolean activo
) {
    public static UsuarioResponse desde(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getUsername(), u.getNombre(), u.getRol(), u.getActivo());
    }
}