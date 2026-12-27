package worksphere.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import worksphere.dto.AuthDtos.UserDto;
import worksphere.dto.WorkspaceDtos.*;
import worksphere.entity.User;
import worksphere.service.ActivityService;
import worksphere.service.WorkflowService;

import java.util.List;

@RestController
@RequestMapping("/api/manager")
@PreAuthorize("hasRole('MANAGER')")
public class ManagerController {

    private final WorkflowService workflowService;
    private final ActivityService activityService;

    public ManagerController(WorkflowService workflowService, ActivityService activityService) {
        this.workflowService = workflowService;
        this.activityService = activityService;
    }

    @GetMapping("/projects")
    public List<ProjectDto> getAssignedProjects(@AuthenticationPrincipal User manager) {
        return workflowService.getManagerProjects(manager);
    }

    @PostMapping("/projects/{id}/complete")
    public ProjectDto completeProject(
            @PathVariable Long id,
            @RequestBody(required = false) CompleteProjectRequest req,
            @AuthenticationPrincipal User manager) {
        return workflowService.completeProject(id, req, manager);
    }

    @GetMapping("/tasks")
    public List<TaskDto> getManagerTasks(@AuthenticationPrincipal User manager) {
        return workflowService.getManagerTasks(manager);
    }

    @PostMapping("/tasks")
    public ResponseEntity<TaskDto> createTask(
            @Valid @RequestBody CreateTaskRequest req,
            @AuthenticationPrincipal User manager) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workflowService.createTaskForTeam(req, manager));
    }

    @PostMapping("/tasks/{id}/open-review")
    public TaskDto openReview(@PathVariable Long id, @AuthenticationPrincipal User manager) {
        return workflowService.openReview(id, manager);
    }

    @PostMapping("/tasks/{id}/approve")
    public TaskDto approveTask(
            @PathVariable Long id,
            @RequestBody(required = false) ReviewRequest req,
            @AuthenticationPrincipal User manager) {
        return workflowService.approveSubmission(id, req, manager);
    }

    @PostMapping("/tasks/{id}/request-changes")
    public TaskDto requestChanges(
            @PathVariable Long id,
            @RequestBody ReviewRequest req,
            @AuthenticationPrincipal User manager) {
        return workflowService.requestChanges(id, req, manager);
    }

    @PatchMapping("/tasks/{id}/reassign")
    public TaskDto reassignTask(
            @PathVariable Long id,
            @RequestBody ReassignTaskRequest req,
            @AuthenticationPrincipal User manager) {
        return workflowService.reassignTask(id, req.assigneeId(), manager);
    }

    @PatchMapping("/tasks/{id}/cancel")
    public TaskDto cancelTask(@PathVariable Long id, @AuthenticationPrincipal User manager) {
        return workflowService.cancelTask(id, manager);
    }

    @GetMapping("/team")
    public List<UserDto> getEmployeesPool(@AuthenticationPrincipal User manager) {
        return workflowService.getManagerEmployeesPool(manager);
    }

    @PostMapping("/team/{employeeId}")
    public UserDto addTeamMember(@PathVariable Long employeeId, @AuthenticationPrincipal User manager) {
        return workflowService.addTeamMember(employeeId, manager);
    }

    @DeleteMapping("/team/{employeeId}")
    public UserDto removeTeamMember(@PathVariable Long employeeId, @AuthenticationPrincipal User manager) {
        return workflowService.removeTeamMember(employeeId, manager);
    }

    @GetMapping("/activities")
    public List<ActivityDto> getActivities(@AuthenticationPrincipal User manager) {
        return workflowService.getManagerActivities(manager);
    }

    @GetMapping("/queries")
    public List<TaskQueryDto> getQueries(@AuthenticationPrincipal User manager) {
        return workflowService.getManagerQueries(manager);
    }

    @PostMapping("/queries/{id}/reply")
    public TaskQueryDto replyQuery(
            @PathVariable Long id,
            @Valid @RequestBody ReplyQueryRequest req,
            @AuthenticationPrincipal User manager) {
        return workflowService.replyToQuery(id, req, manager);
    }
}
