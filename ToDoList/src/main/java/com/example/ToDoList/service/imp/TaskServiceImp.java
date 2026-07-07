package com.example.ToDoList.service.imp;

import com.example.ToDoList.dto.request.TaskRequest;
import com.example.ToDoList.dto.response.TaskResponse;
import com.example.ToDoList.exception.ResourceNotFoundException;
import com.example.ToDoList.model.Task;
import com.example.ToDoList.repository.TaskRepository;
import com.example.ToDoList.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class TaskServiceImp implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public TaskResponse createTask(TaskRequest request) {
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        taskRepository.save(task);
        Task saved =  taskRepository.save(task);
        return mapToResponse(saved);
    }

    @Override
    public TaskResponse updateTask(int id, TaskRequest request) {
        Task task = findActiveTaskOrThrow(id);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());

        Task updated = taskRepository.save(task);
        return mapToResponse(updated);
    }

    @Override
    public void deleteTask(int id) {
        Task task = findActiveTaskOrThrow(id);
        task.setDeletedAt(LocalDateTime.now());
        taskRepository.save(task);
    }

    @Override
    public TaskResponse getTaskById(int id) {
        Task task = findActiveTaskOrThrow(id);
        return mapToResponse(task);
    }

    @Override
    public Page<TaskResponse> getAllTask(Pageable pageable) {
        return taskRepository.findAllByDeletedAtIsNull(pageable)
                .map(this::mapToResponse);
    }

    @Override
    public Page<TaskResponse> searchTask(String keyword, Boolean isCompleted, Pageable pageable) {
        String normalizedKeyword = (keyword == null || keyword.isBlank()) ? null : keyword.trim();
        return taskRepository.search(normalizedKeyword, isCompleted, pageable)
                .map(this::mapToResponse);
    }

    @Override
    public TaskResponse toggleStatus(int id) {
        Task task = findActiveTaskOrThrow(id);
        task.setIsCompleted(!task.getIsCompleted());

        Task updated = taskRepository.save(task);
        return mapToResponse(updated);
    }


    private Task findActiveTaskOrThrow(int id) {
        return taskRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công việc với id = " + id));
    }

    private TaskResponse mapToResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .isCompleted(task.getIsCompleted())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }


}
