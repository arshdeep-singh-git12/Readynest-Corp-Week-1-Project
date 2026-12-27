package worksphere.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public class WorkspaceDtos {

    public record FileAttachmentDto(
        String name,
        String size,
        String type,
        String url
    ) {}

    public record SubmissionDto(
        int version,
        String workDescription,
        String githubUrl,
        String liveUrl,
        List<FileAttachmentDto> files,
        String comments,
        String submittedAt,
        String reviewDecision,
        String managerFeedback,
        String reviewedBy,
        String reviewedAt
    ) {}

    public record TaskDto(
        Long id,
        String code,
        String title,
        String description,
        String category,
        String project,
        String status,
        String priority,
        Long assigneeId,
        String assignee,
        String assigneeEmail,
        String initials,
        Long managerId,
        String manager,
        String managerEmail,
        String assignedDate,
        String dueDate,
        String lastUpdated,
        String managerFeedback,
        String reviewDate,
        SubmissionDto submission,
        List<SubmissionDto> submissionHistory
    ) {}

    public record SubmitWorkRequest(
        @NotBlank(message = "Work description is required")
        @Size(min = 15, message = "Work description must be at least 15 characters")
        String workDescription,
        String githubUrl,
        String liveUrl,
        List<FileAttachmentDto> files,
        String comments
    ) {}

    public record ReviewRequest(
        String feedback
    ) {}

    public record ReassignTaskRequest(
        Long assigneeId
    ) {}

    public record CreateTaskRequest(
        @NotBlank(message = "Task title is required")
        String title,
        String description,
        String category,
        @NotBlank(message = "Project is required")
        String project,
        Long assigneeId,
        String assignee,
        String priority,
        String dueDate
    ) {}

    public record UserSaveRequest(
        @NotBlank(message = "Name is required")
        String name,
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,
        String role,
        String team,
        String designation
    ) {}

    public record ResetPasswordRequest(
        @NotBlank(message = "New password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        String newPassword
    ) {}

    public record TeamDto(
        Long id,
        String name,
        String focus,
        Long managerId,
        String manager,
        List<String> members
    ) {}

    public record TeamSaveRequest(
        @NotBlank(message = "Team name is required")
        String name,
        String focus,
        String manager,
        List<String> members
    ) {}

    public record ProjectDto(
        Long id,
        String name,
        String description,
        String team,
        Long managerId,
        String manager,
        String deadline,
        String status,
        String handoverSummary,
        String finalGithubUrl,
        String finalLiveUrl,
        String completedAt
    ) {}

    public record CompleteProjectRequest(
        String handoverSummary,
        String finalGithubUrl,
        String finalLiveUrl
    ) {}

    public record ProjectSaveRequest(
        @NotBlank(message = "Project name is required")
        String name,
        String description,
        String team,
        Long managerId,
        String manager,
        String deadline
    ) {}

    public record ActivityDto(
        Long id,
        String type,
        String actor,
        String target,
        String detail,
        String timestamp
    ) {}

    public record TaskQueryDto(
        Long id,
        Long taskId,
        String taskTitle,
        Long projectId,
        String projectName,
        Long employeeId,
        String employeeName,
        String employeeEmail,
        Long managerId,
        String managerName,
        String question,
        String reply,
        String status,
        String createdAt,
        String repliedAt
    ) {}

    public record AskQueryRequest(
        @NotBlank(message = "Question is required")
        String question
    ) {}

    public record ReplyQueryRequest(
        @NotBlank(message = "Reply is required")
        String reply
    ) {}
}
