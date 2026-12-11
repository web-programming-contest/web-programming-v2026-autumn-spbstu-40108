package ru.gadgethub.orders;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateOrderRequest(
        @Email(message = "Некорректный адрес почты") String email,
        @NotBlank(message = "Заполните обязательное поле")
        @Size(max = 20, message = "Слишком длинный номер телефона")
        @Pattern(regexp = "^[+\\d()\\-\\s]*$", message = "Телефон может содержать только цифры, +, скобки и дефисы")
        String phone,
        @NotNull(message = "Выберите способ получения") DeliveryType delivery,
        String address,
        @NotNull(message = "Выберите способ оплаты") PaymentType payment,
        boolean packaging,
        @NotEmpty(message = "Корзина пуста") @Valid List<Line> items) {

    public record Line(
            @Positive(message = "Некорректный товар") int goodId,
            @Min(value = 1, message = "Количество должно быть от 1 до 99")
            @Max(value = 99, message = "Количество должно быть от 1 до 99") int quantity) {
    }
}
