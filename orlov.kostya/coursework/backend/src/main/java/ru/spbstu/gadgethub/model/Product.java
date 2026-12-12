package ru.spbstu.gadgethub.model;

import java.util.List;

public record Product(
        int id,
        String name,
        String category,
        String color,
        int price,
        double rating,
        boolean isNew,
        boolean isHit,
        String description,
        List<String> specifications,
        String image) {
}
