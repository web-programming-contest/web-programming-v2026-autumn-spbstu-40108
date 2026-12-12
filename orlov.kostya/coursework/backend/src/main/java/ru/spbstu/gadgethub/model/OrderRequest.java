package ru.spbstu.gadgethub.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record OrderRequest(
        String email,
        @NotBlank String phone,
        @NotBlank String delivery,
        String address,
        @NotBlank String payment,
        boolean packaging,
        @NotEmpty List<OrderItem> items) {
}
