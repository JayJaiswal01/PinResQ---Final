package com.pinresq.dto;

public class ReportResponse {
    private String id;
    private String type;
    private String description;
    private Double latitude;
    private Double longitude;
    private String priority;
    private String status;
    private String locationLabel;
    private String userId;
    private String userName;
    private String assignedToId;
    private String assignedToName;
    private String assignedToRole;
    private String assignedAt;
    private String createdAt;

    public ReportResponse() {}

    public ReportResponse(String id, String type, String description, Double latitude, Double longitude, String priority, String status, String locationLabel, String userId, String userName, String assignedToId, String assignedToName, String assignedToRole, String assignedAt, String createdAt) {
        this.id = id;
        this.type = type;
        this.description = description;
        this.latitude = latitude;
        this.longitude = longitude;
        this.priority = priority;
        this.status = status;
        this.locationLabel = locationLabel;
        this.userId = userId;
        this.userName = userName;
        this.assignedToId = assignedToId;
        this.assignedToName = assignedToName;
        this.assignedToRole = assignedToRole;
        this.assignedAt = assignedAt;
        this.createdAt = createdAt;
    }

    public static ReportResponseBuilder builder() {
        return new ReportResponseBuilder();
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getLocationLabel() { return locationLabel; }
    public void setLocationLabel(String locationLabel) { this.locationLabel = locationLabel; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getAssignedToId() { return assignedToId; }
    public void setAssignedToId(String assignedToId) { this.assignedToId = assignedToId; }
    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }
    public String getAssignedToRole() { return assignedToRole; }
    public void setAssignedToRole(String assignedToRole) { this.assignedToRole = assignedToRole; }
    public String getAssignedAt() { return assignedAt; }
    public void setAssignedAt(String assignedAt) { this.assignedAt = assignedAt; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public static class ReportResponseBuilder {
        private String id;
        private String type;
        private String description;
        private Double latitude;
        private Double longitude;
        private String priority;
        private String status;
        private String locationLabel;
        private String userId;
        private String userName;
        private String assignedToId;
        private String assignedToName;
        private String assignedToRole;
        private String assignedAt;
        private String createdAt;

        public ReportResponseBuilder id(String id) { this.id = id; return this; }
        public ReportResponseBuilder type(String type) { this.type = type; return this; }
        public ReportResponseBuilder description(String description) { this.description = description; return this; }
        public ReportResponseBuilder latitude(Double latitude) { this.latitude = latitude; return this; }
        public ReportResponseBuilder longitude(Double longitude) { this.longitude = longitude; return this; }
        public ReportResponseBuilder priority(String priority) { this.priority = priority; return this; }
        public ReportResponseBuilder status(String status) { this.status = status; return this; }
        public ReportResponseBuilder locationLabel(String locationLabel) { this.locationLabel = locationLabel; return this; }
        public ReportResponseBuilder userId(String userId) { this.userId = userId; return this; }
        public ReportResponseBuilder userName(String userName) { this.userName = userName; return this; }
        public ReportResponseBuilder assignedToId(String assignedToId) { this.assignedToId = assignedToId; return this; }
        public ReportResponseBuilder assignedToName(String assignedToName) { this.assignedToName = assignedToName; return this; }
        public ReportResponseBuilder assignedToRole(String assignedToRole) { this.assignedToRole = assignedToRole; return this; }
        public ReportResponseBuilder assignedAt(String assignedAt) { this.assignedAt = assignedAt; return this; }
        public ReportResponseBuilder createdAt(String createdAt) { this.createdAt = createdAt; return this; }

        public ReportResponse build() {
            return new ReportResponse(id, type, description, latitude, longitude, priority, status, locationLabel, userId, userName, assignedToId, assignedToName, assignedToRole, assignedAt, createdAt);
        }
    }
}
