package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.Task;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByAssigneeId(Long assigneeId);
    List<Task> findByManagerId(Long managerId);
    List<Task> findByProjectId(Long projectId);
}
