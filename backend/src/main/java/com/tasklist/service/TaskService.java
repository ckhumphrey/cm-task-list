package com.tasklist.service;

import com.tasklist.dto.TaskDto;
import com.tasklist.model.Task;
import com.tasklist.repository.TaskRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository repo;

    // Fields the client is allowed to sort by.
    // When due dates are added, include "dueDate" here.
    private static final List<String> ALLOWED_SORT_FIELDS = List.of("createdAt");

    public TaskService(TaskRepository repo) {
        this.repo = repo;
    }

    public List<Task> getAll(String filter, String sortBy, String sortOrder) {
        Sort sort = buildSort(sortBy, sortOrder);

        return switch (filter == null ? "all" : filter.toLowerCase()) {
            case "active"    -> repo.findByCompleted(false, sort);
            case "completed" -> repo.findByCompleted(true, sort);
            default          -> repo.findAll(sort);
        };
    }

    private Sort buildSort(String sortBy, String sortOrder) {
        String field = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortOrder)
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;
        return Sort.by(direction, field);
    }

    public Task getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
    }

    public Task create(TaskDto.Request req) {
        Task task = new Task();
        task.setTitle(req.getTitle());
        task.setDescription(req.getDescription());
        task.setCompleted(req.isCompleted());
        return repo.save(task);
    }

    public Task update(Long id, TaskDto.Request req) {
        Task task = getById(id);
        task.setTitle(req.getTitle());
        task.setDescription(req.getDescription());
        task.setCompleted(req.isCompleted());
        return repo.save(task);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
        }
        repo.deleteById(id);
    }
}
