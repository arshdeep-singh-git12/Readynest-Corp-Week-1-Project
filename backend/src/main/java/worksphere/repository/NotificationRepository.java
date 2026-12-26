package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.Notification;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientIdOrderByIdDesc(Long recipientId);
}
