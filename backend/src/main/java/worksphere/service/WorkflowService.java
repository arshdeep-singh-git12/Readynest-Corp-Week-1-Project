package worksphere.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import worksphere.dto.AuthDtos.UserDto;
import worksphere.dto.WorkspaceDtos.*;
import worksphere.entity.*;
import worksphere.exception.ApiException;
import worksphere.repository.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class WorkflowService {

    private final TaskRepository taskRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final TeamRepository teamRepo;
    private final TaskQueryRepository queryRepo;
    private final ActivityService activityService;

    public WorkflowService(
            TaskRepository taskRepo,
            ProjectRepository projectRepo,
            UserRepository userRepo,
            TeamRepository teamRepo,
            TaskQueryRepository queryRepo,
            ActivityService activityService) {
        this.taskRepo = taskRepo;
        this.projectRepo = projectRepo;
        this.userRepo = userRepo;
        this.teamRepo = teamRepo;
        this.queryRepo = queryRepo;
        this.activityService = activityService;
    }

    // --- EMPLOYEE ENDPOINTS ---

    public List<TaskDto> getEmployeeTasks(User employee) {
        return taskRepo.findByAssigneeId(employee.getId()).stream()
                .filter(t -> !"CANCELLED".equals(t.getStatus()))
                .map(DtoMapper::toTaskDto)
                .toList();
    }

    public List<UserDto> getEmployeeTeammates(User employee) {
        if (employee.getManagerId() == null) {
            return List.of(DtoMapper.toUserDto(employee));
        }
        return userRepo.findByManagerId(employee.getManagerId()).stream()
                .map(DtoMapper::toUserDto)
                .toList();
    }

    public List<ActivityDto> getEmployeeActivities(User employee) {
        Set<String> myTaskTitles = taskRepo.findByAssigneeId(employee.getId()).stream()
                .map(Task::getTitle)
                .collect(Collectors.toSet());

        return activityService.getAll().stream()
                .filter(act -> !"Admin".equalsIgnoreCase(act.actor()))
                .filter(act -> employee.getName().equalsIgnoreCase(act.actor())
                        || myTaskTitles.contains(act.target()))
                .toList();
    }

    @Transactional
    public TaskDto startTask(Long taskId, User employee) {
        Task task = getTaskOrThrow(taskId);
        ensureEmployeeOwner(task, employee);

        if (!"TODO".equals(task.getStatus()) && !"CHANGES_REQUESTED".equals(task.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Only To Do or Changes Requested tasks can be moved to In Progress.");
        }

        task.setStatus("IN_PROGRESS");
        task.setLastUpdated(LocalDate.now());
        Task saved = taskRepo.save(task);
        activityService.log("progress", employee.getName(), saved.getTitle(), "Started work (moved to In Progress)");
        if (saved.getManager() != null) {
            activityService.notifyUser(saved.getManager().getId(), "progress",
                    "Task Started: " + saved.getTitle(),
                    employee.getName() + " moved " + saved.getTitle() + " to In Progress");
        }
        return DtoMapper.toTaskDto(saved);
    }

    @Transactional
    public TaskDto submitWork(Long taskId, SubmitWorkRequest req, User employee) {
        Task task = getTaskOrThrow(taskId);
        ensureEmployeeOwner(task, employee);

        if (!"IN_PROGRESS".equals(task.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Task must be In Progress before submitting for review.");
        }

        int nextVersion = (task.getSubmissions() != null ? task.getSubmissions().size() : 0) + 1;
        TaskSubmission sub = new TaskSubmission();
        sub.setTask(task);
        sub.setVersion(nextVersion);
        sub.setWorkDescription(req.workDescription().trim());
        sub.setGithubUrl(req.githubUrl() != null ? req.githubUrl().trim() : "");
        sub.setLiveUrl(req.liveUrl() != null ? req.liveUrl().trim() : "");
        sub.setComments(req.comments() != null ? req.comments().trim() : "");
        sub.setFilesMetadata(DtoMapper.serializeFiles(req.files()));
        sub.setSubmittedAt(LocalDate.now());
        sub.setReviewDecision("PENDING");

        task.getSubmissions().add(0, sub);
        task.setStatus("SUBMITTED");
        task.setLastUpdated(LocalDate.now());

        Task saved = taskRepo.save(task);
        activityService.log("submitted", employee.getName(), saved.getTitle(),
                "Submitted v" + nextVersion + " for manager review");
        if (saved.getManager() != null) {
            activityService.notifyUser(saved.getManager().getId(), "submitted",
                    "Submission Ready: " + saved.getTitle(),
                    employee.getName() + " submitted work for review");
        }
        return DtoMapper.toTaskDto(saved);
    }

    // --- MANAGER ENDPOINTS ---

    public List<ProjectDto> getManagerProjects(User manager) {
        return projectRepo.findByManagerId(manager.getId()).stream()
                .map(DtoMapper::toProjectDto)
                .toList();
    }

    public List<TaskDto> getManagerTasks(User manager) {
        Set<Long> projIds = projectRepo.findByManagerId(manager.getId()).stream()
                .map(Project::getId)
                .collect(Collectors.toSet());

        return taskRepo.findAll().stream()
                .filter(t -> !"CANCELLED".equals(t.getStatus()))
                .filter(t -> (t.getManager() != null && t.getManager().getId().equals(manager.getId()))
                        || (t.getProject() != null && projIds.contains(t.getProject().getId())))
                .map(DtoMapper::toTaskDto)
                .toList();
    }

    public List<UserDto> getManagerEmployeesPool(User manager) {
        return userRepo.findByRole(Role.EMPLOYEE).stream()
                .filter(e -> manager.getId().equals(e.getManagerId()) || e.getManagerId() == null)
                .map(DtoMapper::toUserDto)
                .toList();
    }

    public List<ActivityDto> getManagerActivities(User manager) {
        Set<String> teamMemberNames = userRepo.findByRole(Role.EMPLOYEE).stream()
                .filter(e -> manager.getId().equals(e.getManagerId()))
                .map(User::getName)
                .collect(Collectors.toSet());

        Set<String> managedTaskTitles = getManagerTasks(manager).stream()
                .map(TaskDto::title)
                .collect(Collectors.toSet());

        return activityService.getAll().stream()
                .filter(act -> !"Admin".equalsIgnoreCase(act.actor()))
                .filter(act -> {
                    if (manager.getName().equalsIgnoreCase(act.actor())) {
                        return true;
                    }
                    return teamMemberNames.contains(act.actor())
                            && managedTaskTitles.contains(act.target());
                })
                .toList();
    }

    @Transactional
    public ProjectDto completeProject(Long projectId, CompleteProjectRequest req, User manager) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found."));
        if (project.getManager() == null || !project.getManager().getId().equals(manager.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only submit your own assigned projects.");
        }

        List<Task> projTasks = taskRepo.findByProjectId(projectId).stream()
                .filter(t -> !"CANCELLED".equals(t.getStatus()))
                .toList();
        if (projTasks.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Divide the project into at least one task before submitting.");
        }
        boolean anyIncomplete = projTasks.stream().anyMatch(t -> !"COMPLETED".equals(t.getStatus()));
        if (anyIncomplete) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "All project tasks must be completed before submitting the project.");
        }

        project.setStatus("Completed");
        project.setCompletedAt(LocalDate.now());
        if (req != null) {
            if (req.handoverSummary() != null && !req.handoverSummary().isBlank()) {
                project.setHandoverSummary(req.handoverSummary().trim());
            }
            if (req.finalGithubUrl() != null && !req.finalGithubUrl().isBlank()) {
                project.setFinalGithubUrl(req.finalGithubUrl().trim());
            }
            if (req.finalLiveUrl() != null && !req.finalLiveUrl().isBlank()) {
                project.setFinalLiveUrl(req.finalLiveUrl().trim());
            }
        }
        Project saved = projectRepo.save(project);
        activityService.log("approved", manager.getName(), saved.getName(), "Submitted completed project");
        for (User admin : userRepo.findByRole(Role.ADMIN)) {
            activityService.notifyUser(admin.getId(), "approved",
                    "Project Completed: " + saved.getName(),
                    manager.getName() + " completed and submitted " + saved.getName());
        }
        return DtoMapper.toProjectDto(saved);
    }

    public List<TaskQueryDto> getTaskQueriesForEmployee(Long taskId, User employee) {
        Task task = getTaskOrThrow(taskId);
        ensureEmployeeOwner(task, employee);
        return queryRepo.findByTaskIdOrderByIdDesc(taskId).stream()
                .map(DtoMapper::toTaskQueryDto)
                .toList();
    }

    @Transactional
    public TaskQueryDto askTaskQuery(Long taskId, AskQueryRequest req, User employee) {
        Task task = getTaskOrThrow(taskId);
        ensureEmployeeOwner(task, employee);
        User manager = task.getManager() != null
                ? task.getManager()
                : (task.getProject() != null ? task.getProject().getManager() : null);

        TaskQuery q = new TaskQuery();
        q.setTask(task);
        q.setProject(task.getProject());
        q.setEmployee(employee);
        q.setManager(manager);
        q.setQuestion(req.question().trim());
        q.setStatus("OPEN");
        q.setCreatedAtLabel(LocalDateTime.now().format(DateTimeFormatter.ofPattern("MMM dd, yyyy · hh:mm a")));

        TaskQuery saved = queryRepo.save(q);
        activityService.log("team", employee.getName(), task.getTitle(), "Asked a project query to Manager");
        if (manager != null) {
            activityService.notifyUser(manager.getId(), "team",
                    "New Project Query: " + task.getTitle(),
                    employee.getName() + " asked: " + saved.getQuestion());
        }
        return DtoMapper.toTaskQueryDto(saved);
    }

    public List<TaskQueryDto> getManagerQueries(User manager) {
        return queryRepo.findByManagerIdOrderByIdDesc(manager.getId()).stream()
                .map(DtoMapper::toTaskQueryDto)
                .toList();
    }

    @Transactional
    public TaskQueryDto replyToQuery(Long queryId, ReplyQueryRequest req, User manager) {
        TaskQuery q = queryRepo.findById(queryId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Query not found."));
        if (q.getManager() == null || !q.getManager().getId().equals(manager.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only reply to queries for your own tasks/projects.");
        }

        q.setReply(req.reply().trim());
        q.setStatus("ANSWERED");
        q.setRepliedAtLabel(LocalDateTime.now().format(DateTimeFormatter.ofPattern("MMM dd, yyyy · hh:mm a")));
        TaskQuery saved = queryRepo.save(q);

        String taskTitle = q.getTask() != null ? q.getTask().getTitle() : "Project";
        activityService.log("approved", manager.getName(), taskTitle, "Replied to query from " + q.getEmployee().getName());
        activityService.notifyUser(q.getEmployee().getId(), "approved",
                "Manager Replied: " + taskTitle,
                manager.getName() + " answered your query.");
        return DtoMapper.toTaskQueryDto(saved);
    }

    @Transactional
    public UserDto addTeamMember(Long employeeId, User manager) {
        User emp = userRepo.findById(employeeId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found."));
        if (emp.getRole() != Role.EMPLOYEE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only Employee accounts can be added to a team.");
        }
        if (emp.getManagerId() != null) {
            throw new ApiException(HttpStatus.CONFLICT, "Employee is already assigned to a manager.");
        }
        emp.setManagerId(manager.getId());

        // Keep Team entity in sync with User.managerId
        List<Team> mgrTeams = teamRepo.findByManagerId(manager.getId());
        if (!mgrTeams.isEmpty()) {
            Team primaryTeam = mgrTeams.get(0);
            if (primaryTeam.getMembers().stream().noneMatch(m -> m.getId().equals(emp.getId()))) {
                primaryTeam.getMembers().add(emp);
                teamRepo.save(primaryTeam);
            }
            emp.setTeamName(primaryTeam.getName());
        }

        User saved = userRepo.save(emp);
        activityService.log("team", manager.getName(), saved.getName(),
                "Added " + (saved.getDesignation() != null ? saved.getDesignation() : "Employee") + " to the team");
        activityService.notifyUser(saved.getId(), "team",
                "Added to Team",
                manager.getName() + " added you to their team");
        return DtoMapper.toUserDto(saved);
    }

    @Transactional
    public UserDto removeTeamMember(Long employeeId, User manager) {
        User emp = userRepo.findById(employeeId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found."));
        if (!manager.getId().equals(emp.getManagerId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only remove employees from your own team.");
        }
        emp.setManagerId(null);

        for (Team team : teamRepo.findByManagerId(manager.getId())) {
            team.getMembers().removeIf(m -> m.getId().equals(emp.getId()));
            teamRepo.save(team);
        }

        User saved = userRepo.save(emp);
        activityService.log("team", manager.getName(), saved.getName(), "Unassigned from team (account preserved)");
        return DtoMapper.toUserDto(saved);
    }

    @Transactional
    public TaskDto createTaskForTeam(CreateTaskRequest req, User manager) {
        Project project = projectRepo.findByNameIgnoreCase(req.project().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found."));
        if (project.getManager() == null || !project.getManager().getId().equals(manager.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only assign tasks for your own assigned projects.");
        }

        User assignee = (req.assigneeId() != null)
                ? userRepo.findById(req.assigneeId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Assigned employee not found."))
                : userRepo.findByRole(Role.EMPLOYEE).stream()
                        .filter(e -> req.assignee() != null && e.getName().equalsIgnoreCase(req.assignee().trim()))
                        .findFirst()
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Assigned employee not found."));

        if (assignee.getRole() != Role.EMPLOYEE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Tasks can only be assigned to Employee accounts.");
        }
        if (!"Active".equalsIgnoreCase(assignee.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Cannot assign tasks to an Inactive or On Leave employee (" + assignee.getName() + ").");
        }

        Task task = new Task();
        task.setTitle(req.title().trim());
        task.setDescription(req.description() != null && !req.description().isBlank()
                ? req.description().trim()
                : "Assigned via Manager Task Portal.");
        task.setCategory(req.category() != null ? req.category() : "Engineering");
        task.setProject(project);
        task.setAssignee(assignee);
        task.setManager(manager);
        task.setStatus("TODO");
        task.setPriority(req.priority() != null ? req.priority() : "Medium");
        task.setAssignedDate(LocalDate.now());
        task.setLastUpdated(LocalDate.now());
        task.setDueDate(req.dueDate() != null && !req.dueDate().isBlank()
                ? LocalDate.parse(req.dueDate())
                : LocalDate.now().plusDays(7));

        Task saved = taskRepo.save(task);
        // Auto-complete the Manager's Project Kickoff planning task once divided into employee work
        for (Task projTask : taskRepo.findByProjectId(project.getId())) {
            if (projTask.getTitle() != null
                    && projTask.getTitle().startsWith("Project Kickoff:")
                    && !"COMPLETED".equals(projTask.getStatus())) {
                projTask.setStatus("COMPLETED");
                projTask.setLastUpdated(LocalDate.now());
                taskRepo.save(projTask);
            }
        }
        activityService.log("team", manager.getName(), saved.getTitle(), "Assigned to " + assignee.getName());
        activityService.notifyUser(assignee.getId(), "task",
                "New Task Assigned: " + saved.getTitle(),
                manager.getName() + " assigned you a " + saved.getPriority() + " priority task due " + saved.getDueDate());
        return DtoMapper.toTaskDto(saved);
    }

    @Transactional
    public TaskDto reassignTask(Long taskId, Long newAssigneeId, User manager) {
        Task task = getTaskOrThrow(taskId);
        ensureManagerAuthorized(task, manager);

        if ("COMPLETED".equals(task.getStatus()) || "CANCELLED".equals(task.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Completed or cancelled tasks cannot be reassigned.");
        }

        User newAssignee = userRepo.findById(newAssigneeId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found."));
        if (newAssignee.getRole() != Role.EMPLOYEE || !"Active".equalsIgnoreCase(newAssignee.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Target user must be an Active Employee.");
        }

        task.setAssignee(newAssignee);
        task.setLastUpdated(LocalDate.now());
        Task saved = taskRepo.save(task);
        activityService.log("team", manager.getName(), saved.getTitle(), "Reassigned to " + newAssignee.getName());
        activityService.notifyUser(newAssignee.getId(), "task",
                "Task Reassigned: " + saved.getTitle(),
                manager.getName() + " reassigned this task to you");
        return DtoMapper.toTaskDto(saved);
    }

    @Transactional
    public TaskDto cancelTask(Long taskId, User manager) {
        Task task = getTaskOrThrow(taskId);
        ensureManagerAuthorized(task, manager);
        if ("COMPLETED".equals(task.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Completed tasks cannot be cancelled.");
        }
        task.setStatus("CANCELLED");
        task.setLastUpdated(LocalDate.now());
        Task saved = taskRepo.save(task);
        activityService.log("team", manager.getName(), saved.getTitle(), "Cancelled task");
        return DtoMapper.toTaskDto(saved);
    }

    @Transactional
    public TaskDto openReview(Long taskId, User manager) {
        Task task = getTaskOrThrow(taskId);
        ensureManagerAuthorized(task, manager);

        if ("SUBMITTED".equals(task.getStatus())) {
            task.setStatus("IN_REVIEW");
            task.setLastUpdated(LocalDate.now());
            return DtoMapper.toTaskDto(taskRepo.save(task));
        }
        return DtoMapper.toTaskDto(task);
    }

    @Transactional
    public TaskDto approveSubmission(Long taskId, ReviewRequest req, User manager) {
        Task task = getTaskOrThrow(taskId);
        ensureManagerAuthorized(task, manager);

        if (!"IN_REVIEW".equals(task.getStatus()) && !"SUBMITTED".equals(task.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only Submitted or In Review tasks can be approved.");
        }

        String fb = req != null && req.feedback() != null && !req.feedback().isBlank()
                ? req.feedback().trim()
                : "Completed & approved!";

        task.setStatus("COMPLETED");
        task.setManagerFeedback(fb);
        task.setReviewDate(LocalDate.now());
        task.setLastUpdated(LocalDate.now());

        TaskSubmission latest = task.getLatestSubmission();
        if (latest != null) {
            latest.setReviewDecision("APPROVED");
            latest.setManagerFeedback(fb);
            latest.setReviewedBy(manager.getName());
            latest.setReviewedAt(LocalDate.now());
        }

        Task saved = taskRepo.save(task);
        String empName = saved.getAssignee() != null ? saved.getAssignee().getName() : "Employee";
        activityService.log("approved", manager.getName(), saved.getTitle(), "Approved submission by " + empName);
        if (saved.getAssignee() != null) {
            activityService.notifyUser(saved.getAssignee().getId(), "approved",
                    "Submission Approved: " + saved.getTitle(),
                    manager.getName() + " approved your submission");
        }
        return DtoMapper.toTaskDto(saved);
    }

    @Transactional
    public TaskDto requestChanges(Long taskId, ReviewRequest req, User manager) {
        Task task = getTaskOrThrow(taskId);
        ensureManagerAuthorized(task, manager);

        if (!"IN_REVIEW".equals(task.getStatus()) && !"SUBMITTED".equals(task.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only Submitted or In Review tasks can have changes requested.");
        }
        if (req == null || req.feedback() == null || req.feedback().trim().length() < 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Feedback (at least 5 characters) is required when requesting changes.");
        }

        String fb = req.feedback().trim();
        task.setStatus("CHANGES_REQUESTED");
        task.setManagerFeedback(fb);
        task.setReviewDate(LocalDate.now());
        task.setLastUpdated(LocalDate.now());

        TaskSubmission latest = task.getLatestSubmission();
        if (latest != null) {
            latest.setReviewDecision("CHANGES_REQUESTED");
            latest.setManagerFeedback(fb);
            latest.setReviewedBy(manager.getName());
            latest.setReviewedAt(LocalDate.now());
        }

        Task saved = taskRepo.save(task);
        String empName = saved.getAssignee() != null ? saved.getAssignee().getName() : "Employee";
        activityService.log("changes", manager.getName(), saved.getTitle(), "Requested changes for " + empName);
        if (saved.getAssignee() != null) {
            activityService.notifyUser(saved.getAssignee().getId(), "changes",
                    "Changes Requested: " + saved.getTitle(),
                    manager.getName() + ": " + fb);
        }
        return DtoMapper.toTaskDto(saved);
    }

    // --- HELPERS ---

    private Task getTaskOrThrow(Long id) {
        return taskRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));
    }

    private void ensureEmployeeOwner(Task task, User employee) {
        if (task.getAssignee() == null || !task.getAssignee().getId().equals(employee.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only update tasks assigned to you.");
        }
    }

    private void ensureManagerAuthorized(Task task, User manager) {
        boolean isTaskManager = task.getManager() != null && task.getManager().getId().equals(manager.getId());
        boolean isProjectManager = task.getProject() != null
                && task.getProject().getManager() != null
                && task.getProject().getManager().getId().equals(manager.getId());
        if (!isTaskManager && !isProjectManager) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorized to manage tasks outside your projects.");
        }
    }
}
