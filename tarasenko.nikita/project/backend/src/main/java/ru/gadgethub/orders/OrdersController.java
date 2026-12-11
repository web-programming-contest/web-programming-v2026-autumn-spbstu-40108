package ru.gadgethub.orders;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.SessionAttribute;
import ru.gadgethub.auth.AuthController;

import java.util.List;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/orders")
public class OrdersController {

    private final OrderService orderService;

    public OrdersController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public CompletableFuture<List<Order>> getOrders(
            @SessionAttribute(AuthController.SESSION_USER) String username) {
        return orderService.findForUser(username);
    }

    @PostMapping
    public CompletableFuture<ResponseEntity<Order>> createOrder(
            @SessionAttribute(AuthController.SESSION_USER) String username,
            @Valid @RequestBody CreateOrderRequest request) {
        return orderService.create(username, request)
                .thenApply(order -> ResponseEntity.status(HttpStatus.CREATED).body(order));
    }
}
