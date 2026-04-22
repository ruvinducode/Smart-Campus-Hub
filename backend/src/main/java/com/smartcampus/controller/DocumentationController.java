package com.smartcampus.controller;

import com.smartcampus.service.DocumentationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/documentation")
@RequiredArgsConstructor
public class DocumentationController {

    private final DocumentationService documentationService;

    @GetMapping("/users/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportUsers() {
        byte[] csvData = documentationService.exportUsersToCsv();
        return createCsvResponse(csvData, "users_directory");
    }

    @GetMapping("/resources/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportResources() {
        byte[] csvData = documentationService.exportResourcesToCsv();
        return createCsvResponse(csvData, "resources_inventory");
    }

    @GetMapping("/bookings/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportBookings() {
        byte[] csvData = documentationService.exportBookingsToCsv();
        return createCsvResponse(csvData, "bookings_history");
    }

    @GetMapping("/tickets/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> exportTickets() {
        byte[] csvData = documentationService.exportTicketsToCsv();
        return createCsvResponse(csvData, "support_tickets");
    }

    private ResponseEntity<byte[]> createCsvResponse(byte[] data, String filenamePrefix) {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        String filename = filenamePrefix + "_" + timestamp + ".csv";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", filename);
        headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");

        return ResponseEntity.ok()
                .headers(headers)
                .body(data);
    }
}
