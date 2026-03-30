package com.tasklist.controller;

import com.tasklist.model.Task;
import com.tasklist.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/dev")
public class DevController {

    private final TaskRepository taskRepository;

    public DevController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // POST /api/dev/seed
    // Inserts a fixed set of sample tasks. Can be called multiple times.
    @PostMapping("/seed")
    @ResponseStatus(HttpStatus.CREATED)
    public List<Task> seed() {
        Instant now = Instant.now();

        // Four spread-out dates within the last 3 weeks
        Instant[] dates = {
            now.minus(1, ChronoUnit.DAYS),
            now.minus(5, ChronoUnit.DAYS),
            now.minus(11, ChronoUnit.DAYS),
            now.minus(19, ChronoUnit.DAYS)
        };

        // title, description, date index
        Object[][] samples = {
            new Object[]{"Set up project repository","Initialize Git repo and push initial commit", 0},
            new Object[]{"Write API documentation", null, 0},
            new Object[]{"Design database schema", "Define tables for users and tasks", 1},
            new Object[]{"Implement login endpoint", null, 1},
            new Object[]{"Add input validation", "Validate title length and required fields", 2},
            new Object[]{"Write unit tests for TaskService", null, 2},
            new Object[]{"Review pull requests", "Check open PRs from the team", 3}
        };

        List<Task> created = java.util.Arrays.stream(samples).map(s -> {
            Task t = new Task();
            t.setTitle((String) s[0]);
            t.setDescription((String) s[1]);
            t.setCompleted(false);
            t.setCreatedAt(dates[(int) s[2]]);
            return taskRepository.save(t);
        }).toList();

        return created;
    }
}
