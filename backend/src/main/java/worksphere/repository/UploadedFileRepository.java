package worksphere.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import worksphere.entity.UploadedFile;

public interface UploadedFileRepository extends JpaRepository<UploadedFile, Long> {
}
