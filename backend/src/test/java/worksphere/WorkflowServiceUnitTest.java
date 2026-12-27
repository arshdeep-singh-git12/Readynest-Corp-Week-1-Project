package worksphere;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import worksphere.dto.WorkspaceDtos.ActivityDto;
import worksphere.dto.WorkspaceDtos.CompleteProjectRequest;
import worksphere.entity.*;
import worksphere.exception.ApiException;
import worksphere.repository.*;
import worksphere.service.ActivityService;
import worksphere.service.WorkflowService;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkflowServiceUnitTest {

    @Mock
    private TaskRepository taskRepo;

    @Mock
    private ProjectRepository projectRepo;

    @Mock
    private UserRepository userRepo;

    @Mock
    private TeamRepository teamRepo;

    @Mock
    private ActivityService activityService;

    @InjectMocks
    private WorkflowService workflowService;

    @Test
    void startTaskMovesTodoToInProgressAndNotifiesManager() {
        User emp = new User();
        emp.setId(4L);
        emp.setName("Arshdeep Singh");
        emp.setRole(Role.EMPLOYEE);

        User mgr = new User();
        mgr.setId(2L);
        mgr.setName("Priya Sharma");
        mgr.setRole(Role.MANAGER);

        Task task = new Task();
        task.setId(10L);
        task.setTitle("Build API");
        task.setStatus("TODO");
        task.setAssignee(emp);
        task.setManager(mgr);

        when(taskRepo.findById(10L)).thenReturn(Optional.of(task));
        when(taskRepo.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        var dto = workflowService.startTask(10L, emp);

        assertEquals("IN_PROGRESS", dto.status());
        verify(activityService).log(eq("progress"), eq("Arshdeep Singh"), eq("Build API"), anyString());
        verify(activityService).notifyUser(eq(2L), eq("progress"), contains("Task Started"), anyString());
    }

    @Test
    void completeProjectRejectsWhenAnyTaskIsIncomplete() {
        User mgr = new User();
        mgr.setId(2L);
        mgr.setName("Priya Sharma");

        Project proj = new Project();
        proj.setId(1L);
        proj.setName("ERP for CGC");
        proj.setManager(mgr);

        Task pending = new Task();
        pending.setStatus("IN_PROGRESS");

        when(projectRepo.findById(1L)).thenReturn(Optional.of(proj));
        when(taskRepo.findByProjectId(1L)).thenReturn(List.of(pending));

        assertThrows(ApiException.class, () ->
                workflowService.completeProject(1L, new CompleteProjectRequest("All done", null, null), mgr));
    }

    @Test
    void completeProjectSavesHandoverAndNotifiesAdmins() {
        User mgr = new User();
        mgr.setId(2L);
        mgr.setName("Priya Sharma");

        User admin = new User();
        admin.setId(1L);
        admin.setRole(Role.ADMIN);

        Project proj = new Project();
        proj.setId(1L);
        proj.setName("ERP for CGC");
        proj.setManager(mgr);
        proj.setDeadline(LocalDate.now().plusDays(5));

        Task doneTask = new Task();
        doneTask.setStatus("COMPLETED");

        when(projectRepo.findById(1L)).thenReturn(Optional.of(proj));
        when(taskRepo.findByProjectId(1L)).thenReturn(List.of(doneTask));
        when(projectRepo.save(any(Project.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepo.findByRole(Role.ADMIN)).thenReturn(List.of(admin));

        var dto = workflowService.completeProject(
                1L,
                new CompleteProjectRequest("All modules integrated and tested.", "https://github.com/org/erp", "https://erp.vercel.app"),
                mgr);

        assertEquals("Completed", dto.status());
        assertEquals("All modules integrated and tested.", dto.handoverSummary());
        assertEquals("https://github.com/org/erp", dto.finalGithubUrl());
        assertEquals("https://erp.vercel.app", dto.finalLiveUrl());
        assertNotNull(dto.completedAt());
        verify(activityService).notifyUser(eq(1L), eq("approved"), contains("Project Completed"), anyString());
    }

    @Test
    void getEmployeeActivitiesExcludesAdminAndOtherTeamTasks() {
        User emp = new User();
        emp.setId(4L);
        emp.setName("Arshdeep Singh");

        Task myTask = new Task();
        myTask.setTitle("Build API");

        when(taskRepo.findByAssigneeId(4L)).thenReturn(List.of(myTask));
        when(activityService.getAll()).thenReturn(List.of(
                new ActivityDto(1L, "team", "Admin", "Secret Project", "Assigned", "now"),
                new ActivityDto(2L, "team", "Priya Sharma", "Build API", "Assigned to Arshdeep Singh", "now"),
                new ActivityDto(3L, "submitted", "Arshdeep Singh", "Build API", "Submitted", "now"),
                new ActivityDto(4L, "team", "Meera Nair", "Other Task", "Assigned to Rohan", "now")
        ));

        var scoped = workflowService.getEmployeeActivities(emp);

        assertEquals(2, scoped.size());
        assertTrue(scoped.stream().noneMatch(a -> "Admin".equals(a.actor())));
        assertTrue(scoped.stream().noneMatch(a -> "Other Task".equals(a.target())));
    }
}
