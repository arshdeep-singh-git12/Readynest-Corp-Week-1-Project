package worksphere.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import worksphere.dto.WorkspaceDtos.FileAttachmentDto;
import worksphere.entity.UploadedFile;
import worksphere.exception.ApiException;
import worksphere.repository.UploadedFileRepository;

import java.io.IOException;
import java.util.Set;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private static final long MAX_BYTES = 5 * 1024 * 1024;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "png", "jpg", "jpeg", "webp", "pdf", "doc", "docx", "md", "txt", "csv", "zip"
    );
    private static final Set<String> SAFE_INLINE_IMAGES = Set.of(
            "image/png", "image/jpeg", "image/webp"
    );

    private final UploadedFileRepository fileRepo;

    public FileController(UploadedFileRepository fileRepo) {
        this.fileRepo = fileRepo;
    }

    @PostMapping("/upload")
    public ResponseEntity<FileAttachmentDto> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded file is empty.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "File exceeds 5 MB limit.");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "attachment";
        String ext = "";
        int dot = originalName.lastIndexOf('.');
        if (dot >= 0 && dot < originalName.length() - 1) {
            ext = originalName.substring(dot + 1).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported file type: ." + ext);
        }

        UploadedFile entity = new UploadedFile();
        entity.setName(originalName);
        entity.setContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
        entity.setSizeLabel(formatSize(file.getSize()));
        entity.setData(file.getBytes());

        UploadedFile saved = fileRepo.save(entity);
        String url = "/api/files/" + saved.getId();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new FileAttachmentDto(saved.getName(), saved.getSizeLabel(), saved.getContentType(), url));
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> download(@PathVariable Long id) {
        UploadedFile file = fileRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "File not found."));

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        try {
            if (file.getContentType() != null) {
                mediaType = MediaType.parseMediaType(file.getContentType());
            }
        } catch (Exception ignored) {}

        String disposition = SAFE_INLINE_IMAGES.contains(mediaType.toString().toLowerCase())
                ? "inline"
                : "attachment";

        String safeName = (file.getName() != null ? file.getName() : "attachment")
                .replaceAll("[\"\\r\\n\\\\/]", "_");

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition + "; filename=\"" + safeName + "\"")
                .body(file.getData());
    }

    private String formatSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024.0) + " KB";
        return String.format("%.1f MB", bytes / (1024.0 * 1024.0));
    }
}
