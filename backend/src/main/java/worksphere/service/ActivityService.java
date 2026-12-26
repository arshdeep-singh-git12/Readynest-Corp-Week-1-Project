package worksphere.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import worksphere.dto.WorkspaceDtos.ActivityDto;
import worksphere.entity.ActivityLog;
import worksphere.entity.Notification;
import worksphere.repository.ActivityLogRepository;
import worksphere.repository.NotificationRepository;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ActivityService {

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("MMM dd, yyyy · hh:mm a");
    private final ActivityLogRepository activityRepo;
    private final NotificationRepository notifRepo;

    public ActivityService(ActivityLogRepository activityRepo, NotificationRepository notifRepo) {
        this.activityRepo = activityRepo;
        this.notifRepo = notifRepo;
    }

    @Transactional
    public void log(String type, String actor, String target, String detail) {
        String ts = LocalDateTime.now().format(FMT);
        activityRepo.save(new ActivityLog(type, actor, target, detail, ts));
    }

    @Transactional
    public void notifyUser(Long recipientId, String type, String title, String detail) {
        if (recipientId == null) return;
        String ts = LocalDateTime.now().format(FMT);
        notifRepo.save(new Notification(recipientId, type, title, detail, ts));
    }

    public List<ActivityDto> getAll() {
        return activityRepo.findAllByOrderByIdDesc().stream()
                .map(DtoMapper::toActivityDto)
                .toList();
    }
}
