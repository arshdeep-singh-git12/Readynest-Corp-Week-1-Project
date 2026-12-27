package worksphere.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "task_queries", indexes = {
    @Index(name = "idx_queries_task", columnList = "task_id"),
    @Index(name = "idx_queries_manager", columnList = "manager_id")
})
public class TaskQuery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "project_id")
    private Project project;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    private User employee;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "manager_id")
    private User manager;

    @Column(length = 1500, nullable = false)
    private String question;

    @Column(length = 1500)
    private String reply;

    @Column(nullable = false)
    private String status = "OPEN";

    private String createdAtLabel;

    private String repliedAtLabel;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public TaskQuery() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Task getTask() { return task; }
    public void setTask(Task task) { this.task = task; }

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

    public User getEmployee() { return employee; }
    public void setEmployee(User employee) { this.employee = employee; }

    public User getManager() { return manager; }
    public void setManager(User manager) { this.manager = manager; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getReply() { return reply; }
    public void setReply(String reply) { this.reply = reply; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAtLabel() { return createdAtLabel; }
    public void setCreatedAtLabel(String createdAtLabel) { this.createdAtLabel = createdAtLabel; }

    public String getRepliedAtLabel() { return repliedAtLabel; }
    public void setRepliedAtLabel(String repliedAtLabel) { this.repliedAtLabel = repliedAtLabel; }
}
