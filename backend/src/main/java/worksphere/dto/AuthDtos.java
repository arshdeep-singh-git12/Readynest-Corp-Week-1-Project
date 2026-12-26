package worksphere.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,

        @NotBlank(message = "Password is required")
        String password
    ) {}

    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, message = "Name must be at least 2 characters")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        String password
    ) {}

    public record ProfileUpdateRequest(
        @NotBlank(message = "Name is required")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,

        String avatarUrl
    ) {}

    public record UserDto(
        Long id,
        String name,
        String initials,
        String avatarUrl,
        String email,
        String role,
        String designation,
        String[] skills,
        String team,
        String status,
        Long managerId,
        String joinedDate
    ) {}

    public record AuthResponse(
        String token,
        UserDto user
    ) {}
}
