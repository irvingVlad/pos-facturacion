package com.irving.pos.caja;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/caja")
@RequiredArgsConstructor
public class CajaController {

    private final CajaService service;

    @PostMapping("/abrir")
    @ResponseStatus(HttpStatus.CREATED)
    public CajaResponse abrir(@Valid @RequestBody AbrirCajaRequest request, Authentication autenticacion) {
        return service.abrir(request, autenticacion.getName());
    }

    @GetMapping("/actual")
    public CajaResponse actual(Authentication autenticacion) {
        return service.actual(autenticacion.getName());
    }

    @PostMapping("/cerrar")
    public CajaResponse cerrar(@Valid @RequestBody CerrarCajaRequest request, Authentication autenticacion) {
        return service.cerrar(request, autenticacion.getName());
    }
}
