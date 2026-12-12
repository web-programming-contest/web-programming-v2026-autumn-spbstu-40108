package ru.spbstu.gadgethub.model;

public record OrderItem(int productId, String name, int price, int quantity, String image) {
}
