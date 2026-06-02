package com.example.complaints.service;

import com.example.complaints.dto.AdminUpdateComplaintRequest;
import com.example.complaints.dto.CreateComplaintRequest;
import com.example.complaints.model.Complaint;
import com.example.complaints.model.ComplaintStatus;
import com.example.complaints.repository.ComplaintRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ComplaintService {
    private final ComplaintRepository complaintRepository;
    private final EmailNotificationService emailNotificationService;

    public ComplaintService(ComplaintRepository complaintRepository, EmailNotificationService emailNotificationService) {
        this.complaintRepository = complaintRepository;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public Complaint create(CreateComplaintRequest request) {
        Complaint complaint = new Complaint();
        complaint.setCitizenName(request.getCitizenName().trim());
        complaint.setEmail(request.getEmail().trim());
        complaint.setCategory(request.getCategory().trim());
        complaint.setSubject(request.getSubject().trim());
        complaint.setDescription(request.getDescription().trim());

        Complaint saved = complaintRepository.save(complaint);
        emailNotificationService.sendCreationEmail(saved);
        return saved;
    }

    @Transactional(readOnly = true)
    public Complaint findByTrackingId(String trackingId) {
        return complaintRepository.findByTrackingIdIgnoreCase(trackingId.trim())
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found"));
    }

    @Transactional(readOnly = true)
    public List<Complaint> findAllForAdmin() {
        return complaintRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @Transactional(readOnly = true)
    public Complaint findById(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found"));
    }

    @Transactional
    public Complaint updateFromAdmin(Long id, AdminUpdateComplaintRequest request) {
        Complaint complaint = findById(id);
        ComplaintStatus previousStatus = complaint.getStatus();
        complaint.setStatus(request.getStatus());
        complaint.setAdminNotes(request.getAdminNotes());

        if (request.getStatus() == ComplaintStatus.CLOSED && previousStatus != ComplaintStatus.CLOSED) {
            complaint.setClosedAt(LocalDateTime.now());
        }
        if (request.getStatus() != ComplaintStatus.CLOSED) {
            complaint.setClosedAt(null);
        }

        Complaint saved = complaintRepository.save(complaint);
        if (saved.getStatus() == ComplaintStatus.CLOSED && previousStatus != ComplaintStatus.CLOSED) {
            emailNotificationService.sendClosureEmail(saved);
        }
        return saved;
    }
}
