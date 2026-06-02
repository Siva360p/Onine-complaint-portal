package com.example.complaints.service;

import com.example.complaints.model.Complaint;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {
    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;

    public EmailNotificationService(JavaMailSender mailSender, @Value("${app.mail.from}") String fromAddress) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
    }

    public void sendCreationEmail(Complaint complaint) {
        String body = """
                Hello %s,

                Your complaint has been registered successfully.

                Tracking ID: %s
                Subject: %s
                Current Status: %s

                Please keep the tracking ID for future status checks.
                """.formatted(
                complaint.getCitizenName(),
                complaint.getTrackingId(),
                complaint.getSubject(),
                complaint.getStatus()
        );
        send(complaint.getEmail(), "Complaint registered: " + complaint.getTrackingId(), body);
    }

    public void sendClosureEmail(Complaint complaint) {
        String notes = complaint.getAdminNotes() == null || complaint.getAdminNotes().isBlank()
                ? "No additional notes were provided."
                : complaint.getAdminNotes();
        String body = """
                Hello %s,

                Your complaint has been closed.

                Tracking ID: %s
                Subject: %s
                Final Status: %s
                Admin Notes: %s

                Thank you for using the complaint portal.
                """.formatted(
                complaint.getCitizenName(),
                complaint.getTrackingId(),
                complaint.getSubject(),
                complaint.getStatus(),
                notes
        );
        send(complaint.getEmail(), "Complaint closed: " + complaint.getTrackingId(), body);
    }

    private void send(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (MailException ex) {
            log.warn("Email notification failed for {}", to, ex);
        }
    }
}
