package worksphere.entity;

public enum Role {
    ADMIN("Admin"),
    MANAGER("Manager"),
    EMPLOYEE("Employee");

    private final String displayName;

    Role(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static Role fromString(String value) {
        if (value == null) return EMPLOYEE;
        return switch (value.trim().toUpperCase()) {
            case "ADMIN" -> ADMIN;
            case "MANAGER" -> MANAGER;
            default -> EMPLOYEE;
        };
    }
}
