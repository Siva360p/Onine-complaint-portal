package com.example.complaints.controller;

import com.example.complaints.dto.AdminUpdateComplaintRequest;
import com.example.complaints.dto.ComplaintResponse;
import com.example.complaints.model.ComplaintStatus;
import com.example.complaints.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/admin/complaints")
public class AdminComplaintController {
    private final ComplaintService complaintService;

    public AdminComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping
    public List<ComplaintResponse> all() {
        return complaintService.findAllForAdmin()
                .stream()
                .map(ComplaintResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public ComplaintResponse one(@PathVariable Long id) {
        return ComplaintResponse.from(complaintService.findById(id));
    }

    @PatchMapping("/{id}/status")
    public ComplaintResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateComplaintRequest request
    ) {
        return ComplaintResponse.from(complaintService.updateFromAdmin(id, request));
    }

    @GetMapping("/statuses")
    public List<ComplaintStatus> statuses() {
        return Arrays.asList(ComplaintStatus.values());
    }
}
