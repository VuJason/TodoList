package com.example.ToDoList.service;

import com.example.ToDoList.dto.request.TaskRequest;
import com.example.ToDoList.dto.response.TaskResponse;
import com.example.ToDoList.model.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface TaskService {
    TaskResponse createTask(TaskRequest request);

    TaskResponse updateTask(int id, TaskRequest request);

    void deleteTask(int id);

    TaskResponse getTaskById(int id);

    Page<TaskResponse> getAllTask(Pageable pageable);

    Page<TaskResponse> searchTask(String keyword, Boolean isCompleted, Pageable pageable);

    TaskResponse toggleStatus(int id);


}
