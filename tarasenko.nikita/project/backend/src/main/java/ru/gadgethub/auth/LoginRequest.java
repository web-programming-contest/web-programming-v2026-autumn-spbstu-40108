package ru.gadgethub.auth;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Заполните обязательное поле") String username,
        @NotBlank(message = "Заполните обязательное поле") String password) {
}
