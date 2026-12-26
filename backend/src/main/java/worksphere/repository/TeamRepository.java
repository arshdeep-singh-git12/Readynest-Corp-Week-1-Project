package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.Team;

import java.util.List;
import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, Long> {
    Optional<Team> findByNameIgnoreCase(String name);
    List<Team> findByManagerId(Long managerId);
}
