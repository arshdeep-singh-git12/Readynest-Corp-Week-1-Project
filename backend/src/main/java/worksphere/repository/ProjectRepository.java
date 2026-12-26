package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.Project;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    Optional<Project> findByNameIgnoreCase(String name);
    List<Project> findByManagerId(Long managerId);
}
