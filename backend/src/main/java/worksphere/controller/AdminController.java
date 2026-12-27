package worksphere.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import worksphere.dto.AuthDtos.UserDto;
import worksphere.dto.WorkspaceDtos.*;
import worksphere.service.ActivityService;
import worksphere.service.AdminService;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ActivityService activityService;

    public AdminController(AdminService adminService, ActivityService activityService) {
        this.adminService = adminService;
        this.activityService = activityService;
    }

    @GetMapping("/users")
    public List<UserDto> getUsers() {
        return adminService.getAllUsers();
    }

    @PostMapping("/users")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody UserSaveRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createUser(req));
    }

    @PutMapping("/users/{id}")
    public UserDto updateUser(@PathVariable Long id, @Valid @RequestBody UserSaveRequest req) {
        return adminService.updateUser(id, req);
    }

    @PatchMapping("/users/{id}/status")
    public UserDto toggleUserStatus(@PathVariable Long id) {
        return adminService.toggleUserStatus(id);
    }

    @PostMapping("/users/{id}/reset-password")
    public UserDto resetUserPassword(@PathVariable Long id, @Valid @RequestBody ResetPasswordRequest req) {
        return adminService.resetUserPassword(id, req.newPassword());
    }

    @GetMapping("/teams")
    public List<TeamDto> getTeams() {
        return adminService.getAllTeams();
    }

    @PostMapping("/teams")
    public ResponseEntity<TeamDto> createTeam(@Valid @RequestBody TeamSaveRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createTeam(req));
    }

    @PutMapping("/teams/{id}")
    public TeamDto updateTeam(@PathVariable Long id, @RequestBody TeamSaveRequest req) {
        return adminService.updateTeam(id, req);
    }

    @GetMapping("/projects")
    public List<ProjectDto> getProjects() {
        return adminService.getAllProjects();
    }

    @PostMapping("/projects")
    public ResponseEntity<ProjectDto> createProject(@Valid @RequestBody ProjectSaveRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.saveProject(null, req));
    }

    @PutMapping("/projects/{id}")
    public ProjectDto updateProject(@PathVariable Long id, @Valid @RequestBody ProjectSaveRequest req) {
        return adminService.saveProject(id, req);
    }

    @GetMapping("/tasks")
    public List<TaskDto> getAllTasks() {
        return adminService.getAllTasks();
    }

    @GetMapping("/activities")
    public List<ActivityDto> getActivities() {
        return activityService.getAll();
    }
}
