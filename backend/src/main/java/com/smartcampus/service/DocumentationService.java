package com.smartcampus.service;

public interface DocumentationService {
    byte[] exportUsersToCsv();
    byte[] exportResourcesToCsv();
    byte[] exportBookingsToCsv();
    byte[] exportTicketsToCsv();
}
