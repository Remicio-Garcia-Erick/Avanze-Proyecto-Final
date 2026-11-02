package com.urbanstyle.repository;
import com.urbanstyle.entity.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CategoriaRepository extends JpaRepository<Categoria,Integer> {}