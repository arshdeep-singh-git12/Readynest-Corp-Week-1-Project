package worksphere.service;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import worksphere.dto.AuthDtos.UserDto;
import worksphere.dto.WorkspaceDtos.*;
import worksphere.entity.*;

import java.util.Collections;
import java.util.List;

public final class DtoMapper {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private DtoMapper() {}

    public static UserDto toUserDto(User u) {
        String[] skills = (u.getSkills() == null || u.getSkills().isBlank())
                ? new String[0]
                : u.getSkills().split("\\s*,\\s*");
        return new UserDto(
                u.getId(),
                u.getName(),
                u.getInitials() != null ? u.getInitials() : makeInitials(u.getName()),
                u.getAvatarUrl(),
                u.getEmail(),
                u.getRole().getDisplayName(),
                u.getDesignation() != null ? u.getDesignation() : u.getRole().getDisplayName(),
                skills,
                u.getTeamName() != null ? u.getTeamName() : "General",
                u.getStatus(),
                u.getManagerId(),
                u.getJoinedDate() != null ? u.getJoinedDate().toString() : null
        );
    }

    public static TeamDto toTeamDto(Team t) {
        List<String> memberNames = t.getMembers().stream().map(User::getName).toList();
        return new TeamDto(
                t.getId(),
                t.getName(),
                t.getFocus(),
                t.getManager() != null ? t.getManager().getId() : null,
                t.getManager() != null ? t.getManager().getName() : "Unassigned",
                memberNames
        );
    }

    public static ProjectDto toProjectDto(Project p) {
        return new ProjectDto(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getTeam() != null ? p.getTeam().getName() : "General",
                p.getManager() != null ? p.getManager().getId() : null,
                p.getManager() != null ? p.getManager().getName() : "Unassigned",
                p.getDeadline() != null ? p.getDeadline().toString() : null,
                p.getStatus(),
                p.getHandoverSummary(),
                p.getFinalGithubUrl(),
                p.getFinalLiveUrl(),
                p.getCompletedAt() != null ? p.getCompletedAt().toString() : null
        );
    }

    public static SubmissionDto toSubmissionDto(TaskSubmission s) {
        if (s == null) return null;
        return new SubmissionDto(
                s.getVersion(),
                s.getWorkDescription(),
                s.getGithubUrl(),
                s.getLiveUrl(),
                parseFiles(s.getFilesMetadata()),
                s.getComments(),
                s.getSubmittedAt() != null ? s.getSubmittedAt().toString() : null,
                s.getReviewDecision(),
                s.getManagerFeedback(),
                s.getReviewedBy(),
                s.getReviewedAt() != null ? s.getReviewedAt().toString() : null
        );
    }

    public static TaskDto toTaskDto(Task t) {
        List<SubmissionDto> history = t.getSubmissions() == null
                ? Collections.emptyList()
                : t.getSubmissions().stream().map(DtoMapper::toSubmissionDto).toList();
        SubmissionDto latest = history.isEmpty() ? null : history.get(0);

        return new TaskDto(
                t.getId(),
                "WS-" + (100 + t.getId()),
                t.getTitle(),
                t.getDescription(),
                t.getCategory() != null ? t.getCategory() : "Engineering",
                t.getProject() != null ? t.getProject().getName() : "General",
                t.getStatus(),
                t.getPriority(),
                t.getAssignee() != null ? t.getAssignee().getId() : null,
                t.getAssignee() != null ? t.getAssignee().getName() : "Unassigned",
                t.getAssignee() != null ? t.getAssignee().getEmail() : null,
                t.getAssignee() != null ? t.getAssignee().getInitials() : "WS",
                t.getManager() != null ? t.getManager().getId() : null,
                t.getManager() != null ? t.getManager().getName() : "Unassigned",
                t.getManager() != null ? t.getManager().getEmail() : null,
                t.getAssignedDate() != null ? t.getAssignedDate().toString() : null,
                t.getDueDate() != null ? t.getDueDate().toString() : null,
                t.getLastUpdated() != null ? t.getLastUpdated().toString() : null,
                t.getManagerFeedback(),
                t.getReviewDate() != null ? t.getReviewDate().toString() : null,
                latest,
                history
        );
    }

    public static ActivityDto toActivityDto(ActivityLog a) {
        return new ActivityDto(
                a.getId(),
                a.getType(),
                a.getActor(),
                a.getTarget(),
                a.getDetail(),
                a.getTimestamp()
        );
    }

    public static TaskQueryDto toTaskQueryDto(TaskQuery q) {
        return new TaskQueryDto(
                q.getId(),
                q.getTask() != null ? q.getTask().getId() : null,
                q.getTask() != null ? q.getTask().getTitle() : "Task",
                q.getProject() != null ? q.getProject().getId() : null,
                q.getProject() != null ? q.getProject().getName() : "General",
                q.getEmployee() != null ? q.getEmployee().getId() : null,
                q.getEmployee() != null ? q.getEmployee().getName() : "Employee",
                q.getEmployee() != null ? q.getEmployee().getEmail() : "",
                q.getManager() != null ? q.getManager().getId() : null,
                q.getManager() != null ? q.getManager().getName() : "Manager",
                q.getQuestion(),
                q.getReply(),
                q.getStatus(),
                q.getCreatedAtLabel(),
                q.getRepliedAtLabel()
        );
    }

    public static String serializeFiles(List<FileAttachmentDto> files) {
        if (files == null || files.isEmpty()) return "[]";
        try {
            return MAPPER.writeValueAsString(files);
        } catch (Exception e) {
            return "[]";
        }
    }

    private static List<FileAttachmentDto> parseFiles(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return MAPPER.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    public static String makeInitials(String name) {
        if (name == null || name.isBlank()) return "WS";
        String[] parts = name.trim().split("\\s+");
        if (parts.length >= 2) {
            return ("" + parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
        }
        return name.trim().substring(0, Math.min(2, name.trim().length())).toUpperCase();
    }
}
