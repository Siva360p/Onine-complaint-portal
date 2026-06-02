package com.example.complaints.controller;

import com.example.complaints.dto.ComplaintResponse;
import com.example.complaints.dto.CreateComplaintRequest;
import com.example.complaints.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/complaints")
public class PublicComplaintController {
    private final ComplaintService complaintService;

    public PublicComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse create(@Valid @RequestBody CreateComplaintRequest request) {
        return ComplaintResponse.from(complaintService.create(request));
    }

    @GetMapping("/track/{trackingId}")
    public ComplaintResponse track(@PathVariable String trackingId) {
        return ComplaintResponse.from(complaintService.findByTrackingId(trackingId));
    }
}
