package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.TaskQuery;

import java.util.List;

public interface TaskQueryRepository extends JpaRepository<TaskQuery, Long> {
    List<TaskQuery> findByTaskIdOrderByIdDesc(Long taskId);
    List<TaskQuery> findByManagerIdOrderByIdDesc(Long managerId);
}
