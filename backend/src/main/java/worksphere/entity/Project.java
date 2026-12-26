package worksphere.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 1000)
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "team_id")
    private Team team;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "manager_id")
    private User manager;

    private LocalDate deadline;

    private String status = "Active";

    @Column(length = 1500)
    private String handoverSummary;

    private String finalGithubUrl;

    private String finalLiveUrl;

    private LocalDate completedAt;

    public Project() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Team getTeam() { return team; }
    public void setTeam(Team team) { this.team = team; }

    public User getManager() { return manager; }
    public void setManager(User manager) { this.manager = manager; }

    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getHandoverSummary() { return handoverSummary; }
    public void setHandoverSummary(String handoverSummary) { this.handoverSummary = handoverSummary; }

    public String getFinalGithubUrl() { return finalGithubUrl; }
    public void setFinalGithubUrl(String finalGithubUrl) { this.finalGithubUrl = finalGithubUrl; }

    public String getFinalLiveUrl() { return finalLiveUrl; }
    public void setFinalLiveUrl(String finalLiveUrl) { this.finalLiveUrl = finalLiveUrl; }

    public LocalDate getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDate completedAt) { this.completedAt = completedAt; }
}
