package ru.gadgethub.orders;

import java.time.Instant;
import java.util.List;

public record Order(
        int id,
        String username,
        Instant createdAt,
        String email,
        String phone,
        DeliveryType delivery,
        String address,
        PaymentType payment,
        boolean packaging,
        List<OrderItem> items,
        int itemsCount,
        int totalPrice) {
}
