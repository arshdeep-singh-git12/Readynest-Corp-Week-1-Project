package worksphere.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "activities")
public class ActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type; // submitted, approved, changes, team

    private String actor;

    private String target;

    private String detail;

    private String timestamp;

    public ActivityLog() {}

    public ActivityLog(String type, String actor, String target, String detail, String timestamp) {
        this.type = type;
        this.actor = actor;
        this.target = target;
        this.detail = detail;
        this.timestamp = timestamp;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }

    public String getTarget() { return target; }
    public void setTarget(String target) { this.target = target; }

    public String getDetail() { return detail; }
    public void setDetail(String detail) { this.detail = detail; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}
