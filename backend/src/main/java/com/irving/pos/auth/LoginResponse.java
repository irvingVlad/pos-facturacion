package com.irving.pos.auth;

public record LoginResponse(
        String token,
        String username,
        String nombre,
        String rol
) {}
