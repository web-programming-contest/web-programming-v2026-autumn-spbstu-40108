package ru.spbstu.gadgethub.model;

import java.time.Instant;
import java.util.List;

public record Order(
        int id,
        String username,
        String email,
        String phone,
        String delivery,
        String address,
        String payment,
        boolean packaging,
        Instant createdAt,
        List<OrderItem> items,
        int total) {
}
