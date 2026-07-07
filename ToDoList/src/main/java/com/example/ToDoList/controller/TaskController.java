package com.example.ToDoList.controller;

import com.example.ToDoList.dto.request.TaskRequest;
import com.example.ToDoList.dto.response.BaseResponse;
import com.example.ToDoList.dto.response.TaskResponse;
import com.example.ToDoList.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
@Validated
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping
    public ResponseEntity<BaseResponse<TaskResponse>> createTask(@Valid @RequestBody TaskRequest request) {
        TaskResponse created = taskService.createTask(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(BaseResponse.success("Tạo công việc thành công", created));
    }

    // Sửa task
    @PutMapping("/{id}")
    public ResponseEntity<BaseResponse<TaskResponse>> updateTask(@PathVariable int id,
                                                                 @Valid @RequestBody TaskRequest request) {
        TaskResponse updated = taskService.updateTask(id, request);
        return ResponseEntity.ok(BaseResponse.success("Cập nhật công việc thành công", updated));
    }

    // Xóa task (xóa mềm)
    @DeleteMapping("/{id}")
    public ResponseEntity<BaseResponse<Void>> deleteTask(@PathVariable int id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(BaseResponse.success("Xóa công việc thành công"));
    }

    // Lấy chi tiết 1 task
    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<TaskResponse>> getTaskById(@PathVariable int id) {
        TaskResponse task = taskService.getTaskById(id);
        return ResponseEntity.ok(BaseResponse.success("Lấy công việc thành công", task));
    }

    // Lấy tất cả task (không tìm/lọc), có phân trang
    // Ví dụ: GET /api/tasks?page=0&size=10
    @GetMapping
    public ResponseEntity<BaseResponse<Page<TaskResponse>>> getAllTask(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<TaskResponse> result = taskService.getAllTask(pageable);
        return ResponseEntity.ok(BaseResponse.success("Lấy danh sách công việc thành công", result));
    }

    // Tìm kiếm + lọc theo trạng thái, có phân trang
    // Ví dụ: GET /api/tasks/search?keyword=báo cáo&isCompleted=false&page=0&size=10
    @GetMapping("/search")
    public ResponseEntity<BaseResponse<Page<TaskResponse>>> searchTask(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean isCompleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<TaskResponse> result = taskService.searchTask(keyword, isCompleted, pageable);
        return ResponseEntity.ok(BaseResponse.success("Tìm kiếm công việc thành công", result));
    }

    // Đánh dấu hoàn thành / chưa hoàn thành
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<BaseResponse<TaskResponse>> toggleStatus(@PathVariable int id) {
        TaskResponse toggled = taskService.toggleStatus(id);
        return ResponseEntity.ok(BaseResponse.success("Cập nhật trạng thái thành công", toggled));
    }
   
}


