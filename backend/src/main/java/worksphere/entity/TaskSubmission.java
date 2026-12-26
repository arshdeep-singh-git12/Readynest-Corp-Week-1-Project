package worksphere.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "task_submissions")
public class TaskSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id")
    private Task task;

    private int version = 1;

    @Column(length = 2000, nullable = false)
    private String workDescription;

    private String githubUrl;

    private String liveUrl;

    @Column(length = 1000)
    private String comments;

    @Column(length = 2000)
    private String filesMetadata; // JSON array of {name, size, type, url}

    private LocalDate submittedAt;

    private String reviewDecision; // PENDING, APPROVED, CHANGES_REQUESTED

    @Column(length = 1000)
    private String managerFeedback;

    private String reviewedBy;

    private LocalDate reviewedAt;

    public TaskSubmission() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Task getTask() { return task; }
    public void setTask(Task task) { this.task = task; }

    public int getVersion() { return version; }
    public void setVersion(int version) { this.version = version; }

    public String getWorkDescription() { return workDescription; }
    public void setWorkDescription(String workDescription) { this.workDescription = workDescription; }

    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }

    public String getLiveUrl() { return liveUrl; }
    public void setLiveUrl(String liveUrl) { this.liveUrl = liveUrl; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }

    public String getFilesMetadata() { return filesMetadata; }
    public void setFilesMetadata(String filesMetadata) { this.filesMetadata = filesMetadata; }

    public LocalDate getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDate submittedAt) { this.submittedAt = submittedAt; }

    public String getReviewDecision() { return reviewDecision; }
    public void setReviewDecision(String reviewDecision) { this.reviewDecision = reviewDecision; }

    public String getManagerFeedback() { return managerFeedback; }
    public void setManagerFeedback(String managerFeedback) { this.managerFeedback = managerFeedback; }

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public LocalDate getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDate reviewedAt) { this.reviewedAt = reviewedAt; }
}
