package worksphere.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import worksphere.dto.AuthDtos.*;
import worksphere.entity.Role;
import worksphere.entity.User;
import worksphere.exception.ApiException;
import worksphere.repository.UserRepository;
import worksphere.security.JwtService;

import java.time.LocalDate;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ActivityService activityService;

    public AuthService(
            UserRepository userRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            ActivityService activityService) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.activityService = activityService;
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepo.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if ("Inactive".equalsIgnoreCase(user.getStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been deactivated by an Administrator.");
        }

        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, DtoMapper.toUserDto(user));
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = new User();
        user.setName(req.name().trim());
        user.setInitials(DtoMapper.makeInitials(req.name()));
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password()));
        // Public registration is strictly restricted to EMPLOYEE role
        user.setRole(Role.EMPLOYEE);
        user.setDesignation("Team Member");
        user.setSkills("React");
        user.setTeamName("WorkSphere UI");
        user.setStatus("Active");
        user.setJoinedDate(LocalDate.now());

        // Assign to default manager Priya Sharma if present
        userRepo.findByEmailIgnoreCase("manager@worksphere.io")
                .ifPresent(mgr -> user.setManagerId(mgr.getId()));

        User saved = userRepo.save(user);
        activityService.log("team", saved.getName(), "WorkSphere", "Registered new Employee account");

        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, DtoMapper.toUserDto(saved));
    }

    @Transactional
    public UserDto updateProfile(User currentUser, ProfileUpdateRequest req) {
        String newEmail = req.email().trim().toLowerCase();
        if (!currentUser.getEmail().equalsIgnoreCase(newEmail)
                && userRepo.existsByEmailIgnoreCase(newEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email is already in use by another account.");
        }
        currentUser.setName(req.name().trim());
        currentUser.setInitials(DtoMapper.makeInitials(req.name()));
        currentUser.setEmail(newEmail);
        if (req.avatarUrl() != null) {
            currentUser.setAvatarUrl(req.avatarUrl().isBlank() ? null : req.avatarUrl().trim());
        }
        User saved = userRepo.save(currentUser);
        return DtoMapper.toUserDto(saved);
    }
}
