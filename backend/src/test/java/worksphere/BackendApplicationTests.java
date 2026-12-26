package worksphere;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import worksphere.dto.AuthDtos.LoginRequest;
import worksphere.dto.AuthDtos.RegisterRequest;
import worksphere.entity.Role;
import worksphere.entity.User;
import worksphere.exception.ApiException;
import worksphere.repository.UserRepository;
import worksphere.service.AuthService;
import worksphere.service.WorkflowService;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class BackendApplicationTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private WorkflowService workflowService;

    @Autowired
    private UserRepository userRepository;

    @Test
    void contextLoads() {
        assertTrue(userRepository.count() >= 3, "Seeded users should exist");
    }

    @Test
    void demoLoginSucceedsAndWrongPasswordFails() {
        var res = authService.login(new LoginRequest("admin@worksphere.io", "Password@123"));
        assertNotNull(res.token());
        assertEquals("Admin", res.user().role());

        assertThrows(ApiException.class, () ->
                authService.login(new LoginRequest("admin@worksphere.io", "wrongpass")));
    }

    @Test
    void publicRegistrationForcesEmployeeRoleAndRejectsDuplicates() {
        String email = "junit." + System.currentTimeMillis() + "@worksphere.io";
        var created = authService.register(new RegisterRequest("Test Emp", email, "Password@123"));
        assertEquals("Employee", created.user().role());

        ApiException dup = assertThrows(ApiException.class, () ->
                authService.register(new RegisterRequest("Test Emp", email, "Password@123")));
        assertEquals(HttpStatus.CONFLICT, dup.getStatus());

        // Cleanup test user
        userRepository.findByEmailIgnoreCase(email).ifPresent(userRepository::delete);
    }

    @Test
    void employeeCannotOpenManagerReview() {
        User employee = userRepository.findByEmailIgnoreCase("employee@worksphere.io").orElseThrow();
        var tasks = workflowService.getEmployeeTasks(employee);
        assertFalse(tasks.isEmpty());
        Long taskId = tasks.get(0).id();

        ApiException ex = assertThrows(ApiException.class, () ->
                workflowService.approveSubmission(taskId, null, employee));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
        assertEquals(Role.EMPLOYEE, employee.getRole());
    }
}
