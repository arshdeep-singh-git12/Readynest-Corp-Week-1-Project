package worksphere.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import worksphere.entity.Notification;
import worksphere.entity.User;
import worksphere.repository.NotificationRepository;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notifRepo;

    public NotificationController(NotificationRepository notifRepo) {
        this.notifRepo = notifRepo;
    }

    @GetMapping
    public List<Notification> getMyNotifications(@AuthenticationPrincipal User currentUser) {
        return notifRepo.findByRecipientIdOrderByIdDesc(currentUser.getId());
    }

    @PostMapping("/read-all")
    @Transactional
    public void markAllRead(@AuthenticationPrincipal User currentUser) {
        List<Notification> list = notifRepo.findByRecipientIdOrderByIdDesc(currentUser.getId());
        for (Notification n : list) {
            n.setRead(true);
        }
        notifRepo.saveAll(list);
    }
}
