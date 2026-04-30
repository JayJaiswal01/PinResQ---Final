package com.pinresq.service;

import com.pinresq.dto.ReportRequest;
import com.pinresq.dto.ReportResponse;
import com.pinresq.model.Report;
import com.pinresq.model.User;
import com.pinresq.repository.ReportRepository;
import com.pinresq.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private static final Logger log = LoggerFactory.getLogger(ReportService.class);

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    public ReportService(ReportRepository reportRepository, UserRepository userRepository, org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public List<ReportResponse> getAllReports() {
        return reportRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReportResponse createReport(ReportRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        Report report = Report.builder()
                .id(UUID.randomUUID())
                .userId(user.getId())
                .userName(user.getName())
                .type(request.getType())
                .description(request.getDescription())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .priority(request.getPriority())
                .status("active")
                .locationLabel(request.getLocationLabel())
                .build();

        try {
            reportRepository.saveAndFlush(report);
        } catch (DataAccessException e) {
            log.error("Failed to persist report to database (check DB connection/URL/schema).", e);
            throw e;
        }
        ReportResponse response = mapToResponse(report);
        try {
            messagingTemplate.convertAndSend("/topic/reports", response);
        } catch (RuntimeException e) {
            // WebSocket issues should not prevent DB persistence
            log.warn("Report persisted, but failed to publish websocket update.", e);
        }
        return response;
    }

    @Transactional
    public ReportResponse assignReport(String reportId, String responderId) {
        Report report = reportRepository.findById(UUID.fromString(reportId)).orElseThrow();
        User responder = userRepository.findById(UUID.fromString(responderId)).orElseThrow();

        report.setAssignedToId(responder.getId());
        report.setAssignedToName(responder.getName());
        report.setAssignedToRole(responder.getRole());
        report.setAssignedAt(LocalDateTime.now());
        report.setStatus("in_progress");

        reportRepository.saveAndFlush(report);
        return mapToResponse(report);
    }

    @Transactional
    public ReportResponse updateReportStatus(String reportId, String status) {
        Report report = reportRepository.findById(UUID.fromString(reportId)).orElseThrow();
        report.setStatus(status);
        reportRepository.saveAndFlush(report);
        return mapToResponse(report);
    }

    private ReportResponse mapToResponse(Report report) {
        DateTimeFormatter formatter = DateTimeFormatter.ISO_DATE_TIME;
        return ReportResponse.builder()
                .id(report.getId().toString())
                .type(report.getType())
                .description(report.getDescription())
                .latitude(report.getLatitude())
                .longitude(report.getLongitude())
                .priority(report.getPriority())
                .status(report.getStatus())
                .locationLabel(report.getLocationLabel())
                .userId(report.getUserId() != null ? report.getUserId().toString() : null)
                .userName(report.getUserName())
                .assignedToId(report.getAssignedToId() != null ? report.getAssignedToId().toString() : null)
                .assignedToName(report.getAssignedToName())
                .assignedToRole(report.getAssignedToRole())
                .assignedAt(report.getAssignedAt() != null ? report.getAssignedAt().format(formatter) : null)
                .createdAt(report.getCreatedAt() != null ? report.getCreatedAt().format(formatter) : null)
                .build();
    }
}
