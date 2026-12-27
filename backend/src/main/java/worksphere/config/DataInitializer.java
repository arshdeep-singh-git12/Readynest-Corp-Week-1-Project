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

        User admin = createUser("Arshdeep Singh", "AS", "admin@worksphere.io", defaultPw, Role.ADMIN, "Platform Admin", "Governance,Architecture,Security", "Platform Admin", "Active", null);
        User daman = createUser("Daman", "DA", "daman@worksphere.io", defaultPw, Role.MANAGER, "Frontend & Security Lead", "React,UI/UX,Auth", "Frontend Team", "Active", null);
        User amit = createUser("Amit", "AM", "amit@worksphere.io", defaultPw, Role.MANAGER, "Backend Lead", "Java,Spring Boot,PostgreSQL", "Backend Team", "Active", null);

        User bipan = createUser("Bipan", "BI", "bipan@worksphere.io", defaultPw, Role.EMPLOYEE, "Frontend Developer", "React,CSS,Vite", "Frontend Team", "Active", daman.getId());
        User antariksh = createUser("Antariksh", "AN", "antariksh@worksphere.io", defaultPw, Role.EMPLOYEE, "Backend Engineer", "Java,Spring Boot,PostgreSQL", "Backend Team", "Active", amit.getId());

        Team frontendTeam = createTeam("Frontend Team", "UI/UX & Responsive Web Portals", daman, List.of(bipan));
        Team backendTeam = createTeam("Backend Team", "Spring Boot REST APIs & PostgreSQL", amit, List.of(antariksh));
        Team securityTeam = createTeam("Security Team", "JWT Authentication & Role Guards", daman, List.of(bipan));

        Project prjOnboarding = createProject("Customer Onboarding Portal", "Responsive login, registration, and role-based workspace onboarding.", frontendTeam, daman, LocalDate.now().plusDays(14));
        Project prjCore = createProject("Core API & Database", "Spring Boot REST endpoints and Supabase PostgreSQL persistence.", backendTeam, amit, LocalDate.now().plusDays(20));
        Project prjAuth = createProject("Auth & Access Guard", "Stateless JWT authentication and role-scoped authorization rules.", securityTeam, daman, LocalDate.now().plusDays(25));

        createTask("Build Login & Registration UI",
                "Implement responsive login and registration screens with client-side validation and theme support.",
                "Frontend", "IN_PROGRESS", "High", prjOnboarding, bipan, daman, LocalDate.now().plusDays(3), null, null);

        TaskSubmission roleSub = new TaskSubmission();
        roleSub.setWorkDescription("Configured role-based route protection for Admin, Manager, and Employee portals.");
        roleSub.setGithubUrl("https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project");
        roleSub.setComments("Ready for manager review.");
        roleSub.setSubmittedAt(LocalDate.now());
        createTask("Design Role Access Matrix",
                "Verify permission boundaries across Admin, Manager, and Employee endpoints.",
                "Security", "SUBMITTED", "High", prjAuth, bipan, daman, LocalDate.now().plusDays(2), roleSub, null);

        createTask("Implement REST APIs & PostgreSQL Schema",
                "Build Spring Data JPA entities and REST controllers connected to Supabase PostgreSQL.",
                "Backend", "TODO", "High", prjCore, antariksh, amit, LocalDate.now().plusDays(5), null, null);

        TaskSubmission dbSub = new TaskSubmission();
        dbSub.setWorkDescription("Configured BCrypt password hashing and stateless JWT token verification.");
        dbSub.setGithubUrl("https://github.com/arshdeep-singh-git12/Readynest-Corp-Week-1-Project");
        dbSub.setSubmittedAt(LocalDate.now().minusDays(1));
        createTask("Configure JWT & BCrypt Security",
                "Set up stateless JWT authentication filter and password encoding.",
                "Security", "COMPLETED", "Medium", prjCore, antariksh, amit, LocalDate.now().minusDays(1), dbSub,
                "Verified token validation and role guards. Approved!");

        activityRepo.saveAll(List.of(
                new ActivityLog("team", admin.getName(), "WorkSphere", "Initialized organization teams and projects", "Today · 09:00 AM"),
                new ActivityLog("submitted", bipan.getName(), "Design Role Access Matrix", "Submitted work for manager review", "Today · 10:30 AM"),
                new ActivityLog("approved", amit.getName(), "Configure JWT & BCrypt Security", "Approved submission by Antariksh", "Yesterday · 05:00 PM")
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
