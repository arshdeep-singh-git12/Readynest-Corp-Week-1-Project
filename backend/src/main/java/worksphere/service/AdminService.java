package worksphere.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import worksphere.dto.AuthDtos.UserDto;
import worksphere.dto.WorkspaceDtos.*;
import worksphere.entity.*;
import worksphere.exception.ApiException;
import worksphere.repository.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepo;
    private final TeamRepository teamRepo;
    private final ProjectRepository projectRepo;
    private final TaskRepository taskRepo;
    private final PasswordEncoder passwordEncoder;
    private final ActivityService activityService;

    public AdminService(
            UserRepository userRepo,
            TeamRepository teamRepo,
            ProjectRepository projectRepo,
            TaskRepository taskRepo,
            PasswordEncoder passwordEncoder,
            ActivityService activityService) {
        this.userRepo = userRepo;
        this.teamRepo = teamRepo;
        this.projectRepo = projectRepo;
        this.taskRepo = taskRepo;
        this.passwordEncoder = passwordEncoder;
        this.activityService = activityService;
    }

    public List<UserDto> getAllUsers() {
        return userRepo.findAll().stream().map(DtoMapper::toUserDto).toList();
    }

    @Transactional
    public UserDto createUser(UserSaveRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already exists.");
        }
        User u = new User();
        u.setName(req.name().trim());
        u.setInitials(DtoMapper.makeInitials(req.name()));
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode("Password@123"));
        u.setRole(Role.fromString(req.role()));
        u.setTeamName(req.team() != null ? req.team().trim() : "General");
        u.setDesignation(req.designation() != null ? req.designation().trim() : u.getRole().getDisplayName());
        u.setStatus("Active");
        u.setJoinedDate(LocalDate.now());
        User saved = userRepo.save(u);
        syncUserTeamMembership(saved, saved.getTeamName());
        activityService.log("team", "Admin", saved.getName(), "Added " + saved.getRole().getDisplayName() + " user");
        return DtoMapper.toUserDto(saved);
    }

    @Transactional
    public UserDto updateUser(Long id, UserSaveRequest req) {
        User u = userRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        String email = req.email().trim().toLowerCase();
        if (!u.getEmail().equalsIgnoreCase(email) && userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already in use.");
        }
        u.setName(req.name().trim());
        u.setInitials(DtoMapper.makeInitials(req.name()));
        u.setEmail(email);
        if (req.role() != null) {
            Role nextRole = Role.fromString(req.role());
            if ("admin@worksphere.io".equalsIgnoreCase(u.getEmail()) && nextRole != Role.ADMIN) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot change the role of the primary Administrator account.");
            }
            u.setRole(nextRole);
        }
        if (req.team() != null) u.setTeamName(req.team().trim());
        if (req.designation() != null) u.setDesignation(req.designation().trim());
        User saved = userRepo.save(u);
        if (req.team() != null) {
            syncUserTeamMembership(saved, saved.getTeamName());
        }
        return DtoMapper.toUserDto(saved);
    }

    private void syncUserTeamMembership(User user, String teamName) {
        if (teamName == null || teamName.isBlank()) {
            return;
        }
        for (Team existing : teamRepo.findAll()) {
            boolean wasMember = existing.getMembers().removeIf(m -> m.getId().equals(user.getId()));
            if (wasMember) {
                teamRepo.save(existing);
            }
        }
        teamRepo.findByNameIgnoreCase(teamName.trim()).ifPresent(targetTeam -> {
            if (user.getRole() == Role.EMPLOYEE) {
                boolean alreadyMember = targetTeam.getMembers().stream()
                        .anyMatch(m -> m.getId().equals(user.getId()));
                if (!alreadyMember) {
                    targetTeam.getMembers().add(user);
                    teamRepo.save(targetTeam);
                }
                if (targetTeam.getManager() != null) {
                    user.setManagerId(targetTeam.getManager().getId());
                    userRepo.save(user);
                }
            }
        });
    }

    @Transactional
    public UserDto toggleUserStatus(Long id) {
        User u = userRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        if ("admin@worksphere.io".equalsIgnoreCase(u.getEmail())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot deactivate the primary Administrator account.");
        }
        String nextStatus = "Active".equalsIgnoreCase(u.getStatus()) ? "Inactive" : "Active";
        u.setStatus(nextStatus);
        User saved = userRepo.save(u);
        activityService.log("team", "Admin", saved.getName(), "Changed user status to " + nextStatus);
        return DtoMapper.toUserDto(saved);
    }

    @Transactional
    public UserDto resetUserPassword(Long id, String newPassword) {
        User u = userRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        if (u.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Emergency password reset is restricted to Employee and Manager accounts.");
        }
        u.setPassword(passwordEncoder.encode(newPassword));
        User saved = userRepo.save(u);
        activityService.log("team", "Admin", saved.getName(), "Reset account password (emergency)");
        activityService.notifyUser(saved.getId(), "team",
                "Password Updated",
                "An Administrator updated your password. Please sign in with your new password.");
        return DtoMapper.toUserDto(saved);
    }

    public List<TeamDto> getAllTeams() {
        return teamRepo.findAll().stream().map(DtoMapper::toTeamDto).toList();
    }

    @Transactional
    public TeamDto createTeam(TeamSaveRequest req) {
        Team t = new Team();
        t.setName(req.name().trim());
        t.setFocus(req.focus() != null ? req.focus().trim() : "Cross-functional delivery");
        if (req.manager() != null) {
            userRepo.findByRole(Role.MANAGER).stream()
                    .filter(m -> m.getName().equalsIgnoreCase(req.manager().trim()))
                    .findFirst()
                    .ifPresent(t::setManager);
        }
        Team saved = teamRepo.save(t);
        activityService.log("team", "Admin", saved.getName(), "Created new team");
        return DtoMapper.toTeamDto(saved);
    }

    @Transactional
    public TeamDto updateTeam(Long id, TeamSaveRequest req) {
        Team t = teamRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Team not found."));
        if (req.name() != null && !req.name().isBlank()) t.setName(req.name().trim());
        if (req.focus() != null) t.setFocus(req.focus().trim());
        if (req.manager() != null) {
            userRepo.findByRole(Role.MANAGER).stream()
                    .filter(m -> m.getName().equalsIgnoreCase(req.manager().trim()))
                    .findFirst()
                    .ifPresent(t::setManager);
        }
        if (req.members() != null) {
            List<User> resolved = new ArrayList<>();
            for (String memberName : req.members()) {
                userRepo.findAll().stream()
                        .filter(u -> u.getName().equalsIgnoreCase(memberName))
                        .findFirst()
                        .ifPresent(u -> {
                            resolved.add(u);
                            if (t.getManager() != null) {
                                u.setManagerId(t.getManager().getId());
                                u.setTeamName(t.getName());
                                userRepo.save(u);
                            }
                        });
            }
            t.setMembers(resolved);
        } else if (t.getManager() != null) {
            // Sync managerId for existing team members when team manager changes
            for (User member : t.getMembers()) {
                member.setManagerId(t.getManager().getId());
                userRepo.save(member);
            }
        }
        return DtoMapper.toTeamDto(teamRepo.save(t));
    }

    public List<ProjectDto> getAllProjects() {
        return projectRepo.findAll().stream().map(DtoMapper::toProjectDto).toList();
    }

    @Transactional
    public ProjectDto saveProject(Long id, ProjectSaveRequest req) {
        Project p = (id != null)
                ? projectRepo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found."))
                : new Project();

        p.setName(req.name().trim());
        p.setDescription(req.description() != null ? req.description().trim() : "");
        if (req.deadline() != null && !req.deadline().isBlank()) {
            p.setDeadline(LocalDate.parse(req.deadline()));
        }
        if (req.team() != null) {
            teamRepo.findByNameIgnoreCase(req.team().trim()).ifPresent(p::setTeam);
        }
        if (req.managerId() != null) {
            userRepo.findById(req.managerId()).ifPresent(p::setManager);
        } else if (req.manager() != null) {
            userRepo.findByRole(Role.MANAGER).stream()
                    .filter(m -> m.getName().equalsIgnoreCase(req.manager().trim()))
                    .findFirst()
                    .ifPresent(p::setManager);
        }

        Project saved = projectRepo.save(p);

        // Keep open tasks' manager aligned with the project's assigned manager
        if (saved.getManager() != null) {
            List<Task> projTasks = taskRepo.findByProjectId(saved.getId());
            for (Task task : projTasks) {
                if (!"COMPLETED".equals(task.getStatus()) && !"CANCELLED".equals(task.getStatus())) {
                    task.setManager(saved.getManager());
                    taskRepo.save(task);
                }
            }
        }

        String mgrName = saved.getManager() != null ? saved.getManager().getName() : "Manager";
        if (id == null) {
            activityService.log("team", "Admin", saved.getName(), "Assigned project to " + mgrName);
            if (saved.getManager() != null) {
                Task kickoff = new Task();
                kickoff.setTitle("Project Kickoff: " + saved.getName());
                kickoff.setDescription(
                        saved.getDescription() != null && !saved.getDescription().isBlank()
                                ? saved.getDescription()
                                : "Review project requirements and assign tasks to your team.");
                kickoff.setCategory("Planning");
                kickoff.setStatus("TODO");
                kickoff.setPriority("High");
                kickoff.setProject(saved);
                kickoff.setManager(saved.getManager());
                kickoff.setAssignee(saved.getManager());
                kickoff.setAssignedDate(LocalDate.now());
                kickoff.setDueDate(saved.getDeadline() != null ? saved.getDeadline() : LocalDate.now().plusDays(7));
                kickoff.setLastUpdated(LocalDate.now());
                taskRepo.save(kickoff);
            }
        }
        if (saved.getManager() != null) {
            activityService.notifyUser(saved.getManager().getId(), "team",
                    "Project Assigned: " + saved.getName(),
                    "Admin assigned you to manage " + saved.getName());
        }
        return DtoMapper.toProjectDto(saved);
    }

    public List<TaskDto> getAllTasks() {
        return taskRepo.findAll().stream().map(DtoMapper::toTaskDto).toList();
    }
}
