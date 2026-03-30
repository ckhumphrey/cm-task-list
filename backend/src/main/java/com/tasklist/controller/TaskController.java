package com.tasklist.controller;

import com.tasklist.dto.TaskDto;
import com.tasklist.model.Task;
import com.tasklist.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // GET /api/tasks?filter=all|active|completed&sortBy=createdAt&sortOrder=asc|desc
    @GetMapping
    public List<Task> getAll(
            @RequestParam(required = false) String filter,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortOrder) {
        return taskService.getAll(filter, sortBy, sortOrder);
    }

    // GET /api/tasks/{id}
    @GetMapping("/{id}")
    public Task getById(@PathVariable Long id) {
        return taskService.getById(id);
    }

    // POST /api/tasks
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(@Valid @RequestBody TaskDto.Request req) {
        return taskService.create(req);
    }

    // PUT /api/tasks/{id}
    @PutMapping("/{id}")
    public Task update(@PathVariable Long id, @Valid @RequestBody TaskDto.Request req) {
        return taskService.update(id, req);
    }

    // DELETE /api/tasks/{id}
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        taskService.delete(id);
    }
}
