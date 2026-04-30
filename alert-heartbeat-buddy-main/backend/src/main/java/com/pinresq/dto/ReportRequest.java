package com.pinresq.dto;

public class ReportRequest {
    private String type;
    private String description;
    private Double latitude;
    private Double longitude;
    private String priority;
    private String locationLabel;
    private boolean confirmed;

    public ReportRequest() {}

    public ReportRequest(String type, String description, Double latitude, Double longitude, String priority, String locationLabel, boolean confirmed) {
        this.type = type;
        this.description = description;
        this.latitude = latitude;
        this.longitude = longitude;
        this.priority = priority;
        this.locationLabel = locationLabel;
        this.confirmed = confirmed;
    }

    // Getters and Setters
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
    public String getLocationLabel() { return locationLabel; }
    public void setLocationLabel(String locationLabel) { this.locationLabel = locationLabel; }
    public boolean isConfirmed() { return confirmed; }
    public void setConfirmed(boolean confirmed) { this.confirmed = confirmed; }
}
