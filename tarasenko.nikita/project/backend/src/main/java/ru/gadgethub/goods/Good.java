package ru.gadgethub.goods;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record Good(
        int id,
        String name,
        String type,
        String color,
        int price,
        double rating,
        int popularity,
        LocalDate addedAt,
        List<String> labels,
        String image,
        String description,
        Map<String, String> characteristics) {
}
