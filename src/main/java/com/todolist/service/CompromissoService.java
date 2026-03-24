package com.todolist.service;

import com.todolist.model.Compromisso;
import com.todolist.repository.CompromissoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CompromissoService {

    @Autowired
    private CompromissoRepository compromissoRepository;

    public List<Compromisso> listarTodos() {
        return compromissoRepository.findAllByOrderByDataHoraAsc();
    }

    public List<Compromisso> listarPorPeriodo(LocalDateTime inicio, LocalDateTime fim) {
        return compromissoRepository.findByDataHoraBetweenOrderByDataHoraAsc(inicio, fim);
    }

    public List<Compromisso> listarPorCategoria(String categoria) {
        return compromissoRepository.findByCategoriaOrderByDataHoraAsc(categoria);
    }

    public List<Compromisso> listarPorPrioridade(String prioridade) {
        return compromissoRepository.findByPrioridadeOrderByDataHoraAsc(prioridade);
    }

    public Compromisso salvar(Compromisso compromisso) {
        // Validação: Não permitir compromissos no passado (regra de negócio do PDF)
        if (compromisso.getDataHora().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Não é possível agendar compromissos em datas passadas.");
        }
        
        // Atribuir valores padrão se estiverem nulos
        if (compromisso.getCategoria() == null || compromisso.getCategoria().isEmpty()) {
            compromisso.setCategoria("Geral");
        }
        if (compromisso.getPrioridade() == null || compromisso.getPrioridade().isEmpty()) {
            compromisso.setPrioridade("Média");
        }
        
        return compromissoRepository.save(compromisso);
    }

    public Optional<Compromisso> buscarPorId(Long id) {
        return compromissoRepository.findById(id);
    }

    public Compromisso atualizar(Long id, Compromisso atualizado) {
        Compromisso existente = compromissoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compromisso não encontrado"));
        
        existente.setDescricao(atualizado.getDescricao());
        existente.setDataHora(atualizado.getDataHora());
        existente.setCategoria(atualizado.getCategoria());
        existente.setPrioridade(atualizado.getPrioridade());
        
        if (existente.getDataHora().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("A nova data do compromisso não pode ser no passado.");
        }
        
        return compromissoRepository.save(existente);
    }

    public void deletar(Long id) {
        compromissoRepository.deleteById(id);
    }
}
