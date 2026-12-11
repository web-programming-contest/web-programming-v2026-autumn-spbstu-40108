package ru.gadgethub.orders;

public record OrderItem(int goodId, String name, int price, int quantity) {
}
