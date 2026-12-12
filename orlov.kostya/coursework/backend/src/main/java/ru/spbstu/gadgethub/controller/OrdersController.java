package ru.spbstu.gadgethub.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import ru.spbstu.gadgethub.model.Order;
import ru.spbstu.gadgethub.model.OrderRequest;
import ru.spbstu.gadgethub.model.User;
import ru.spbstu.gadgethub.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrdersController {
    private final OrderService orderService;

    public OrdersController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<?> history(HttpSession session) {
        User user = (User) session.getAttribute("user");
        return user == null
                ? ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
                : ResponseEntity.ok(orderService.findByUsername(user.username()));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody OrderRequest request, HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if ("Доставка".equals(request.delivery()) && (request.address() == null || request.address().isBlank())) {
            return ResponseEntity.badRequest().body(List.of("Заполните адрес доставки"));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.create(user.username(), request));
    }
}
