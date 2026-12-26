package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.Role;
import worksphere.entity.User;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRole(Role role);
    List<User> findByManagerId(Long managerId);
}
