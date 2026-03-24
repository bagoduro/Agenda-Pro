package com.todolist.controller;

import com.todolist.model.Compromisso;
import com.todolist.service.CompromissoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/compromissos")
public class CompromissoController {

    @Autowired
    private CompromissoService compromissoService;

    @GetMapping
    public List<Compromisso> listarTodos() {
        return compromissoService.listarTodos();
    }

    @GetMapping("/filtro")
    public List<Compromisso> listarPorPeriodo(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime inicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fim) {
        return compromissoService.listarPorPeriodo(inicio, fim);
    }

    @GetMapping("/categoria")
    public List<Compromisso> listarPorCategoria(@RequestParam String categoria) {
        return compromissoService.listarPorCategoria(categoria);
    }

    @GetMapping("/prioridade")
    public List<Compromisso> listarPorPrioridade(@RequestParam String prioridade) {
        return compromissoService.listarPorPrioridade(prioridade);
    }

    @PostMapping
    public ResponseEntity<Compromisso> criar(@Valid @RequestBody Compromisso compromisso) {
        try {
            return ResponseEntity.ok(compromissoService.salvar(compromisso));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Compromisso> buscarPorId(@PathVariable Long id) {
        return compromissoService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Compromisso> atualizar(@PathVariable Long id, @Valid @RequestBody Compromisso compromisso) {
        try {
            return ResponseEntity.ok(compromissoService.atualizar(id, compromisso));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        compromissoService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
