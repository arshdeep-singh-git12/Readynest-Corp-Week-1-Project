package worksphere.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import worksphere.entity.*;
import worksphere.repository.*;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepo;
    private final TeamRepository teamRepo;
    private final ProjectRepository projectRepo;
    private final TaskRepository taskRepo;
    private final ActivityLogRepository activityRepo;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepo,
            TeamRepository teamRepo,
            ProjectRepository projectRepo,
            TaskRepository taskRepo,
            ActivityLogRepository activityRepo,
            PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.teamRepo = teamRepo;
        this.projectRepo = projectRepo;
        this.taskRepo = taskRepo;
        this.activityRepo = activityRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) {
            userRepo.findByEmailIgnoreCase("admin@worksphere.io").ifPresent(primaryAdmin -> {
                if (primaryAdmin.getRole() != Role.ADMIN || !"Active".equalsIgnoreCase(primaryAdmin.getStatus())) {
                    primaryAdmin.setRole(Role.ADMIN);
                    primaryAdmin.setStatus("Active");
                    userRepo.save(primaryAdmin);
                }
            });
            for (Project proj : projectRepo.findAll()) {
                List<Task> projTasks = taskRepo.findByProjectId(proj.getId());
                if (proj.getManager() != null && projTasks.isEmpty()) {
                    Task kickoff = new Task();
                    kickoff.setTitle("Project Kickoff: " + proj.getName());
                    kickoff.setDescription(
                            proj.getDescription() != null && !proj.getDescription().isBlank()
                                    ? proj.getDescription()
                                    : "Review project requirements and assign tasks to your team.");
                    kickoff.setCategory("Planning");
                    kickoff.setStatus("TODO");
                    kickoff.setPriority("High");
                    kickoff.setProject(proj);
                    kickoff.setManager(proj.getManager());
                    kickoff.setAssignee(proj.getManager());
                    kickoff.setAssignedDate(LocalDate.now());
                    kickoff.setDueDate(proj.getDeadline() != null ? proj.getDeadline() : LocalDate.now().plusDays(7));
                    kickoff.setLastUpdated(LocalDate.now());
                    taskRepo.save(kickoff);
                } else {
                    boolean hasEmployeeTasks = projTasks.stream()
                            .anyMatch(t -> t.getTitle() == null || !t.getTitle().startsWith("Project Kickoff:"));
                    if (hasEmployeeTasks) {
                        for (Task t : projTasks) {
                            if (t.getTitle() != null && t.getTitle().startsWith("Project Kickoff:") && !"COMPLETED".equals(t.getStatus())) {
                                t.setStatus("COMPLETED");
                                t.setLastUpdated(LocalDate.now());
                                taskRepo.save(t);
                            }
                        }
                    }
                }
            }
            return;
        }

        String defaultPw = passwordEncoder.encode("Password@123");

        User admin = createUser("Vikram Malhotra", "VM", "admin@worksphere.io", defaultPw, Role.ADMIN, "Platform Admin", "Governance,Security", "Platform Admin", "Active", null);
        User priya = createUser("Priya Sharma", "PS", "manager@worksphere.io", defaultPw, Role.MANAGER, "Engineering Manager", "Agile,React,Architecture", "WorkSphere UI", "Active", null);
        User meera = createUser("Meera Nair", "MN", "meera.nair@worksphere.io", defaultPw, Role.MANAGER, "Backend Lead", "Java,Spring Boot,MySQL", "Backend Core", "Active", null);

        User arshdeep = createUser("Arshdeep Singh", "AS", "employee@worksphere.io", defaultPw, Role.EMPLOYEE, "Full Stack Developer", "React,Spring Boot,MySQL", "WorkSphere UI", "Active", priya.getId());
        User aarav = createUser("Aarav Mehta", "AM", "aarav.mehta@worksphere.io", defaultPw, Role.EMPLOYEE, "UI/UX Engineer", "Figma,React,Accessibility", "WorkSphere UI", "Active", priya.getId());
        User rohan = createUser("Rohan Verma", "RV", "rohan.verma@worksphere.io", defaultPw, Role.EMPLOYEE, "QA Engineer", "Postman,Playwright,API Testing", "Backend Core", "Active", meera.getId());
        User sneha = createUser("Sneha Kapoor", "SK", "sneha.kapoor@worksphere.io", defaultPw, Role.EMPLOYEE, "Backend Developer", "Java,Spring Security,MySQL", "Security & Roles", "On Leave", priya.getId());
        createUser("Kabir Joshi", "KJ", "kabir.joshi@worksphere.io", defaultPw, Role.EMPLOYEE, "Frontend Developer", "React,TypeScript,CSS", "General", "Active", null);
        createUser("Ananya Rao", "AR", "ananya.rao@worksphere.io", defaultPw, Role.EMPLOYEE, "DevOps Engineer", "Docker,GitHub Actions,Vercel", "General", "Active", null);

        Team uiTeam = createTeam("WorkSphere UI", "Frontend & Design System", priya, List.of(aarav, arshdeep));
        Team coreTeam = createTeam("Backend Core", "Spring Boot REST APIs & Database", meera, List.of(arshdeep, rohan));
        Team secTeam = createTeam("Security & Roles", "Authentication & Role Guards", priya, List.of(sneha));

        Project prjUi = createProject("WorkSphere UI", "Responsive enterprise frontend with role-based dashboards and Kanban.", uiTeam, priya, LocalDate.now().plusDays(14));
        Project prjCore = createProject("Backend Core", "Spring Boot REST API, JPA entities, and MySQL database schema.", coreTeam, meera, LocalDate.now().plusDays(20));
        Project prjSec = createProject("Security & Roles", "Role-based access control for Admin, Manager, and Employee portals.", secTeam, priya, LocalDate.now().plusDays(25));

        createTask("Design the onboarding & login flow",
                "Make the first five minutes feel effortless across desktop and mobile viewports with accessible validation.",
                "Design", "TODO", "High", prjUi, arshdeep, priya, LocalDate.now().plusDays(4), null, null);

        createTask("Build the Task REST API",
                "Create Spring Boot controller with GET and POST /api/tasks endpoints, proper status codes, and Postman verification.",
                "Engineering", "IN_PROGRESS", "High", prjCore, arshdeep, meera, LocalDate.now().plusDays(3), null, null);

        TaskSubmission docSub = new TaskSubmission();
        docSub.setWorkDescription("Completed OpenAPI summary and Postman collection for GET /api/tasks and POST /api/tasks.");
        docSub.setGithubUrl("https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project");
        docSub.setLiveUrl("https://worksphere-docs-demo.vercel.app");
        docSub.setComments("Ready for review.");
        docSub.setFilesMetadata("[{\"name\":\"api-endpoints-v1.pdf\",\"size\":\"420 KB\",\"type\":\"application/pdf\"}]");
        docSub.setSubmittedAt(LocalDate.now());
        createTask("Write API documentation",
                "Document request/response payloads, error codes, and example curl snippets for all task endpoints.",
                "Documentation", "SUBMITTED", "Medium", prjUi, arshdeep, priya, LocalDate.now().plusDays(2), docSub, null);

        TaskSubmission roleSub = new TaskSubmission();
        roleSub.setWorkDescription("Implemented role-based navigation and dashboard separation for Admin, Manager, and Employee.");
        roleSub.setGithubUrl("https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project");
        roleSub.setComments("Initial role configuration submitted.");
        roleSub.setFilesMetadata("[{\"name\":\"role-access-notes.md\",\"size\":\"18 KB\",\"type\":\"text/markdown\"}]");
        roleSub.setSubmittedAt(LocalDate.now().minusDays(2));
        createTask("Configure role access rules",
                "Define permission boundaries for Admin, Manager, and Employee views and verify route guards.",
                "Product", "CHANGES_REQUESTED", "High", prjSec, arshdeep, priya, LocalDate.now().minusDays(1), roleSub,
                "Please add a guard preventing Employees from approving their own tasks.");

        TaskSubmission erSub = new TaskSubmission();
        erSub.setWorkDescription("Created full ER diagram covering users, roles, teams, projects, and task submissions.");
        erSub.setFilesMetadata("[{\"name\":\"worksphere-er-diagram.png\",\"size\":\"680 KB\",\"type\":\"image/png\"}]");
        erSub.setSubmittedAt(LocalDate.now().minusDays(3));
        createTask("Finalize database ER diagram",
                "Model users, roles, projects, teams, and tasks relationships with foreign keys and constraints.",
                "Engineering", "COMPLETED", "Medium", prjCore, arshdeep, meera, LocalDate.now().minusDays(2), erSub,
                "Clean normalization and clear foreign key relationships. Approved!");

        TaskSubmission a11ySub = new TaskSubmission();
        a11ySub.setWorkDescription("Audited mobile screens at 375px and 414px widths; verified 44px touch targets and focus rings.");
        a11ySub.setSubmittedAt(LocalDate.now());
        createTask("Review mobile prototype accessibility",
                "Check keyboard navigation, contrast ratios, and touch targets across mobile breakpoints.",
                "Research", "IN_REVIEW", "Low", prjUi, aarav, priya, LocalDate.now().plusDays(5), a11ySub, null);

        createTask("Create Postman test suite for /api/tasks",
                "Add automated status code and schema assertions for GET and POST endpoints.",
                "Engineering", "IN_PROGRESS", "Medium", prjCore, rohan, meera, LocalDate.now().minusDays(2), null, null);

        activityRepo.saveAll(List.of(
                new ActivityLog("team", admin.getName(), "WorkSphere", "Initialized organization workspaces", "Today · 09:00 AM"),
                new ActivityLog("submitted", arshdeep.getName(), "Write API documentation", "Submitted work for manager review", "Today · 10:30 AM"),
                new ActivityLog("changes", priya.getName(), "Configure role access rules", "Requested changes for Arshdeep Singh", "Yesterday · 04:15 PM")
        ));
    }

    private User createUser(String name, String initials, String email, String pw, Role role,
                            String designation, String skills, String teamName, String status, Long managerId) {
        User u = new User();
        u.setName(name);
        u.setInitials(initials);
        u.setEmail(email);
        u.setPassword(pw);
        u.setRole(role);
        u.setDesignation(designation);
        u.setSkills(skills);
        u.setTeamName(teamName);
        u.setStatus(status);
        u.setManagerId(managerId);
        u.setJoinedDate(LocalDate.now().minusDays(15));
        return userRepo.save(u);
    }

    private Team createTeam(String name, String focus, User manager, List<User> members) {
        Team t = new Team();
        t.setName(name);
        t.setFocus(focus);
        t.setManager(manager);
        t.setMembers(members);
        return teamRepo.save(t);
    }

    private Project createProject(String name, String desc, Team team, User manager, LocalDate deadline) {
        Project p = new Project();
        p.setName(name);
        p.setDescription(desc);
        p.setTeam(team);
        p.setManager(manager);
        p.setDeadline(deadline);
        p.setStatus("Active");
        return projectRepo.save(p);
    }

    private void createTask(String title, String desc, String category, String status, String priority,
                            Project project, User assignee, User manager, LocalDate dueDate,
                            TaskSubmission sub, String feedback) {
        Task t = new Task();
        t.setTitle(title);
        t.setDescription(desc);
        t.setCategory(category);
        t.setStatus(status);
        t.setPriority(priority);
        t.setProject(project);
        t.setAssignee(assignee);
        t.setManager(manager);
        t.setAssignedDate(LocalDate.now().minusDays(5));
        t.setDueDate(dueDate);
        t.setLastUpdated(LocalDate.now());
        if (sub != null) {
            sub.setTask(t);
            sub.setVersion(1);
            sub.setReviewDecision("COMPLETED".equals(status) ? "APPROVED"
                    : "CHANGES_REQUESTED".equals(status) ? "CHANGES_REQUESTED" : "PENDING");
            sub.setManagerFeedback(feedback);
            if (feedback != null) {
                sub.setReviewedBy(manager.getName());
                sub.setReviewedAt(LocalDate.now().minusDays(1));
            }
            t.setSubmissions(List.of(sub));
        }
        t.setManagerFeedback(feedback);
        if (feedback != null) {
            t.setReviewDate(LocalDate.now().minusDays(1));
        }
        taskRepo.save(t);
    }
}
