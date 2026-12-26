package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.ActivityLog;

import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findAllByOrderByIdDesc();
}
