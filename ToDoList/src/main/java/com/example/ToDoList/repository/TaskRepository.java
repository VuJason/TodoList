package com.example.ToDoList.repository;

import com.example.ToDoList.model.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Integer> {

    Page<Task> findAllByDeletedAtIsNull(Pageable pageable);

    Optional<Task> findByIdAndDeletedAtIsNull(int id);

    @Query("""
            SELECT t FROM Task t
            WHERE t.deletedAt IS NULL
              AND (:keyword IS NULL OR
                   LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
                   LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:isCompleted IS NULL OR t.isCompleted = :isCompleted)
            """)
    Page<Task> search(@Param("keyword") String keyword,
                      @Param("isCompleted") Boolean isCompleted,
                      Pageable pageable);
}
