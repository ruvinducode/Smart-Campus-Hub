package com.smartcampus.service.impl;

import com.smartcampus.entity.Booking;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.User;
import com.smartcampus.repository.BookingRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.repository.TicketRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.DocumentationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class DocumentationServiceImpl implements DocumentationService {

    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;
    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;

    @Override
    public byte[] exportUsersToCsv() {
        List<User> users = userRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter pw = new PrintWriter(out)) {
            pw.println("ID,Name,Email,Role,Status,Created At");
            for (User user : users) {
                pw.printf("%d,%s,%s,%s,%s,%s%n",
                        user.getId(),
                        escapeCsv(user.getName()),
                        escapeCsv(user.getEmail()),
                        user.getRole(),
                        user.getEnabled() ? "Active" : "Disabled",
                        user.getCreatedAt());
            }
        }
        return out.toByteArray();
    }

    @Override
    public byte[] exportResourcesToCsv() {
        List<Resource> resources = resourceRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter pw = new PrintWriter(out)) {
            pw.println("ID,Name,Type,Status,Capacity,Location,Purchase Cost");
            for (Resource res : resources) {
                pw.printf("%d,%s,%s,%s,%d,%s,%s%n",
                        res.getId(),
                        escapeCsv(res.getName()),
                        res.getType(),
                        res.getStatus(),
                        res.getCapacity() != null ? res.getCapacity() : 0,
                        escapeCsv(res.getLocation()),
                        res.getPurchaseCost() != null ? res.getPurchaseCost().toString() : "0.00");
            }
        }
        return out.toByteArray();
    }

    @Override
    public byte[] exportBookingsToCsv() {
        List<Booking> bookings = bookingRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter pw = new PrintWriter(out)) {
            pw.println("ID,Resource Name,User Name,Start Time,End Time,Status");
            for (Booking b : bookings) {
                String resourceName = b.getResource() != null ? b.getResource().getName() : "N/A";
                String userName = b.getUser() != null ? b.getUser().getName() : "N/A";
                pw.printf("%d,%s,%s,%s,%s,%s%n",
                        b.getId(),
                        escapeCsv(resourceName),
                        escapeCsv(userName),
                        b.getStartTime(),
                        b.getEndTime(),
                        b.getStatus());
            }
        }
        return out.toByteArray();
    }

    @Override
    public byte[] exportTicketsToCsv() {
        List<Ticket> tickets = ticketRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter pw = new PrintWriter(out)) {
            pw.println("ID,Title,Category,Priority,Status,Reported By,Created At");
            for (Ticket t : tickets) {
                String reportedBy = t.getReportedBy() != null ? t.getReportedBy().getName() : "N/A";
                pw.printf("%d,%s,%s,%s,%s,%s,%s%n",
                        t.getId(),
                        escapeCsv(t.getTitle()),
                        t.getCategory(),
                        t.getPriority(),
                        t.getStatus(),
                        escapeCsv(reportedBy),
                        t.getCreatedAt());
            }
        }
        return out.toByteArray();
    }

    private String escapeCsv(String data) {
        if (data == null) {
            return "";
        }
        String escapedData = data.replaceAll("\\R", " ");
        if (data.contains(",") || data.contains("\"") || data.contains("'")) {
            data = data.replace("\"", "\"\"");
            escapedData = "\"" + data + "\"";
        }
        return escapedData;
    }
}
