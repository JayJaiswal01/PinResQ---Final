package com.pinresq.dto;

public class AssignRequest {
    private String responderId;

    public AssignRequest() {}
    public AssignRequest(String responderId) { this.responderId = responderId; }

    public String getResponderId() { return responderId; }
    public void setResponderId(String responderId) { this.responderId = responderId; }
}
