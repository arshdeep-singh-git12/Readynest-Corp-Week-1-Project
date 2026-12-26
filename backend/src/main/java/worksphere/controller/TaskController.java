package worksphere.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import worksphere.dto.WorkspaceDtos.TaskDto;
import worksphere.entity.Task;
import worksphere.exception.ApiException;
import worksphere.service.DtoMapper;
import worksphere.service.TaskService;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<TaskDto> getAllTasks() {
        return taskService.getAllTasks().stream().map(DtoMapper::toTaskDto).toList();
    }

    @GetMapping("/{id}")
    public TaskDto getTaskById(@PathVariable Long id) {
        Task task = taskService.getTaskById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));
        return DtoMapper.toTaskDto(task);
    }

    @PostMapping
    public TaskDto createTask(@RequestBody Task task) {
        return DtoMapper.toTaskDto(taskService.createTask(task));
    }

    @PutMapping("/{id}")
    public TaskDto updateTask(@PathVariable Long id, @RequestBody Task task) {
        return DtoMapper.toTaskDto(taskService.updateTask(id, task));
    }

    @DeleteMapping("/{id}")
    public String deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return "Task deleted successfully";
    }
}
