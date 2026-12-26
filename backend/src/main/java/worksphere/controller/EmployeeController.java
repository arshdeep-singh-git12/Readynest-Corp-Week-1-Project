package worksphere.controller;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import worksphere.dto.AuthDtos.UserDto;
import worksphere.dto.WorkspaceDtos.SubmitWorkRequest;
import worksphere.dto.WorkspaceDtos.TaskDto;
import worksphere.entity.User;
import worksphere.service.ActivityService;
import worksphere.service.WorkflowService;
import worksphere.dto.WorkspaceDtos.ActivityDto;

import java.util.List;

@RestController
@RequestMapping("/api/employee")
@PreAuthorize("hasRole('EMPLOYEE')")
public class EmployeeController {

    private final WorkflowService workflowService;
    private final ActivityService activityService;

    public EmployeeController(WorkflowService workflowService, ActivityService activityService) {
        this.workflowService = workflowService;
        this.activityService = activityService;
    }

    @GetMapping("/tasks")
    public List<TaskDto> getMyTasks(@AuthenticationPrincipal User employee) {
        return workflowService.getEmployeeTasks(employee);
    }

    @PostMapping("/tasks/{id}/start")
    public TaskDto startTask(@PathVariable Long id, @AuthenticationPrincipal User employee) {
        return workflowService.startTask(id, employee);
    }

    @PostMapping("/tasks/{id}/submit")
    public TaskDto submitWork(
            @PathVariable Long id,
            @Valid @RequestBody SubmitWorkRequest req,
            @AuthenticationPrincipal User employee) {
        return workflowService.submitWork(id, req, employee);
    }

    @GetMapping("/team")
    public List<UserDto> getTeammates(@AuthenticationPrincipal User employee) {
        return workflowService.getEmployeeTeammates(employee);
    }

    @GetMapping("/activities")
    public List<ActivityDto> getActivities() {
        return activityService.getAll();
    }
}
