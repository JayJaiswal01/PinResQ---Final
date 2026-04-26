package com.pinresq.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    @Column(columnDefinition = "BINARY(16)")
    private UUID id;

    @Column(name = "user_id", columnDefinition = "BINARY(16)")
    private UUID userId;

    @Column(name = "user_name")
    private String userName;

    @Column(nullable = false)
    private String type;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private String priority;

    @Column(name = "location_label")
    private String locationLabel;

    @Column(name = "assigned_to_id", columnDefinition = "BINARY(16)")
    private UUID assignedToId;

    @Column(name = "assigned_to_name")
    private String assignedToName;

    @Column(name = "assigned_to_role")
    private String assignedToRole;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public Report() {}

    public Report(UUID id, UUID userId, String userName, String type, String description, Double latitude, Double longitude, String status, String priority, String locationLabel, UUID assignedToId, String assignedToName, String assignedToRole, LocalDateTime assignedAt, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.userName = userName;
        this.type = type;
        this.description = description;
        this.latitude = latitude;
        this.longitude = longitude;
        this.status = status;
        this.priority = priority;
        this.locationLabel = locationLabel;
        this.assignedToId = assignedToId;
        this.assignedToName = assignedToName;
        this.assignedToRole = assignedToRole;
        this.assignedAt = assignedAt;
        this.createdAt = createdAt;
    }

    public static ReportBuilder builder() {
        return new ReportBuilder();
    }

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getLocationLabel() { return locationLabel; }
    public void setLocationLabel(String locationLabel) { this.locationLabel = locationLabel; }
    public UUID getAssignedToId() { return assignedToId; }
    public void setAssignedToId(UUID assignedToId) { this.assignedToId = assignedToId; }
    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }
    public String getAssignedToRole() { return assignedToRole; }
    public void setAssignedToRole(String assignedToRole) { this.assignedToRole = assignedToRole; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static class ReportBuilder {
        private UUID id;
        private UUID userId;
        private String userName;
        private String type;
        private String description;
        private Double latitude;
        private Double longitude;
        private String status;
        private String priority;
        private String locationLabel;
        private UUID assignedToId;
        private String assignedToName;
        private String assignedToRole;
        private LocalDateTime assignedAt;
        private LocalDateTime createdAt;

        public ReportBuilder id(UUID id) { this.id = id; return this; }
        public ReportBuilder userId(UUID userId) { this.userId = userId; return this; }
        public ReportBuilder userName(String userName) { this.userName = userName; return this; }
        public ReportBuilder type(String type) { this.type = type; return this; }
        public ReportBuilder description(String description) { this.description = description; return this; }
        public ReportBuilder latitude(Double latitude) { this.latitude = latitude; return this; }
        public ReportBuilder longitude(Double longitude) { this.longitude = longitude; return this; }
        public ReportBuilder status(String status) { this.status = status; return this; }
        public ReportBuilder priority(String priority) { this.priority = priority; return this; }
        public ReportBuilder locationLabel(String locationLabel) { this.locationLabel = locationLabel; return this; }
        public ReportBuilder assignedToId(UUID assignedToId) { this.assignedToId = assignedToId; return this; }
        public ReportBuilder assignedToName(String assignedToName) { this.assignedToName = assignedToName; return this; }
        public ReportBuilder assignedToRole(String assignedToRole) { this.assignedToRole = assignedToRole; return this; }
        public ReportBuilder assignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; return this; }
        public ReportBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Report build() {
            return new Report(id, userId, userName, type, description, latitude, longitude, status, priority, locationLabel, assignedToId, assignedToName, assignedToRole, assignedAt, createdAt);
        }
    }
}
