package com.todolist.repository;

import com.todolist.model.Compromisso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CompromissoRepository extends JpaRepository<Compromisso, Long> {
    
    // Filtro por período
    List<Compromisso> findByDataHoraBetweenOrderByDataHoraAsc(LocalDateTime start, LocalDateTime end);
    
    // Listagem ordenada por data
    List<Compromisso> findAllByOrderByDataHoraAsc();

    // Filtro por categoria
    List<Compromisso> findByCategoriaOrderByDataHoraAsc(String categoria);

    // Filtro por prioridade
    List<Compromisso> findByPrioridadeOrderByDataHoraAsc(String prioridade);
}
