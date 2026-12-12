package ru.spbstu.gadgethub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import ru.spbstu.gadgethub.model.Order;
import ru.spbstu.gadgethub.model.OrderRequest;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {
    private final ObjectMapper objectMapper;
    private final Path file;

    public OrderService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper.copy();
        this.objectMapper.registerModule(new JavaTimeModule());
        this.file = Path.of("data", "orders.json");
    }

    public synchronized List<Order> findByUsername(String username) {
        return read().stream()
                .filter(order -> username.equals(order.username()))
                .sorted((left, right) -> right.createdAt().compareTo(left.createdAt()))
                .toList();
    }

    public synchronized Order create(String username, OrderRequest request) {
        List<Order> orders = new ArrayList<>(read());
        int total = request.items().stream().mapToInt(item -> item.price() * item.quantity()).sum();
        int id = orders.stream().mapToInt(Order::id).max().orElse(0) + 1;
        Order order = new Order(id, username, request.email(), request.phone(),
                request.delivery(), request.address(), request.payment(), request.packaging(),
                Instant.now(), request.items(), total);
        orders.add(order);
        write(orders);
        return order;
    }

    private List<Order> read() {
        try {
            if (!Files.exists(file)) {
                return new ArrayList<>();
            }
            return objectMapper.readValue(file.toFile(), new TypeReference<>() {});
        } catch (IOException exception) {
            throw new IllegalStateException("Не удалось прочитать историю заказов", exception);
        }
    }

    private void write(List<Order> orders) {
        try {
            Files.createDirectories(file.getParent());
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(file.toFile(), orders);
        } catch (IOException exception) {
            throw new IllegalStateException("Не удалось сохранить заказ", exception);
        }
    }
}
