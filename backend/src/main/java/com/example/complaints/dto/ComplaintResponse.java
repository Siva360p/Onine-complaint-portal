package com.example.complaints.dto;

import com.example.complaints.model.Complaint;
import com.example.complaints.model.ComplaintStatus;

import java.time.LocalDateTime;

public class ComplaintResponse {
    private Long id;
    private String trackingId;
    private String citizenName;
    private String email;
    private String category;
    private String subject;
    private String description;
    private ComplaintStatus status;
    private String adminNotes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime closedAt;

    public static ComplaintResponse from(Complaint complaint) {
        ComplaintResponse response = new ComplaintResponse();
        response.id = complaint.getId();
        response.trackingId = complaint.getTrackingId();
        response.citizenName = complaint.getCitizenName();
        response.email = complaint.getEmail();
        response.category = complaint.getCategory();
        response.subject = complaint.getSubject();
        response.description = complaint.getDescription();
        response.status = complaint.getStatus();
        response.adminNotes = complaint.getAdminNotes();
        response.createdAt = complaint.getCreatedAt();
        response.updatedAt = complaint.getUpdatedAt();
        response.closedAt = complaint.getClosedAt();
        return response;
    }

    public Long getId() {
        return id;
    }

    public String getTrackingId() {
        return trackingId;
    }

    public String getCitizenName() {
        return citizenName;
    }

    public String getEmail() {
        return email;
    }

    public String getCategory() {
        return category;
    }

    public String getSubject() {
        return subject;
    }

    public String getDescription() {
        return description;
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public String getAdminNotes() {
        return adminNotes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public LocalDateTime getClosedAt() {
        return closedAt;
    }
}
