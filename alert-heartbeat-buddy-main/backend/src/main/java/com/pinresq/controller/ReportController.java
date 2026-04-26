package com.pinresq.controller;

import com.pinresq.dto.AssignRequest;
import com.pinresq.dto.ReportRequest;
import com.pinresq.dto.ReportResponse;
import com.pinresq.dto.StatusUpdateRequest;
import com.pinresq.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<ReportResponse>> getAllReports() {
        return ResponseEntity.ok(service.getAllReports());
    }

    @PostMapping
    public ResponseEntity<ReportResponse> createReport(
            @RequestBody ReportRequest request
    ) {
        return ResponseEntity.ok(service.createReport(request));
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<ReportResponse> assignReport(
            @PathVariable String id,
            @RequestBody AssignRequest request
    ) {
        return ResponseEntity.ok(service.assignReport(id, request.getResponderId()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ReportResponse> updateStatus(
            @PathVariable String id,
            @RequestBody StatusUpdateRequest request
    ) {
        return ResponseEntity.ok(service.updateReportStatus(id, request.getStatus()));
    }
}
