package com.example.complaints.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CreateComplaintRequest {
    @NotBlank
    @Size(max = 120)
    private String citizenName;

    @Email
    @NotBlank
    @Size(max = 180)
    private String email;

    @NotBlank
    @Size(max = 120)
    private String category;

    @NotBlank
    @Size(max = 180)
    private String subject;

    @NotBlank
    @Size(max = 5000)
    private String description;

    public String getCitizenName() {
        return citizenName;
    }

    public void setCitizenName(String citizenName) {
        this.citizenName = citizenName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
