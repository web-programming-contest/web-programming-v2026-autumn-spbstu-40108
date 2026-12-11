package ru.gadgethub.orders;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;
import ru.gadgethub.goods.Good;
import ru.gadgethub.goods.GoodsRepository;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrdersRepository ordersRepository;
    private final GoodsRepository goodsRepository;

    public OrderService(OrdersRepository ordersRepository, GoodsRepository goodsRepository) {
        this.ordersRepository = ordersRepository;
        this.goodsRepository = goodsRepository;
    }

    public CompletableFuture<List<Order>> findForUser(String username) {
        return ordersRepository.findAll().thenApply(orders -> orders.stream()
                .filter(order -> order.username().equals(username))
                .sorted(Comparator.comparingInt(Order::id).reversed())
                .toList());
    }

    public CompletableFuture<Order> create(String username, CreateOrderRequest request) {
        boolean isDelivery = request.delivery() == DeliveryType.DELIVERY;
        if (isDelivery && !StringUtils.hasText(request.address())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Укажите адрес доставки");
        }
        return goodsRepository.findAll().thenCompose(goods -> {
            List<OrderItem> items = buildItems(goods, request.items());
            return ordersRepository.add(id -> toOrder(id, username, request, items));
        });
    }

    private List<OrderItem> buildItems(List<Good> goods, List<CreateOrderRequest.Line> lines) {
        Map<Integer, Good> goodsById = goods.stream()
                .collect(Collectors.toMap(Good::id, Function.identity()));
        List<OrderItem> items = new ArrayList<>();
        for (CreateOrderRequest.Line line : lines) {
            Good good = goodsById.get(line.goodId());
            if (good == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Товар не найден: id=" + line.goodId());
            }
            items.add(new OrderItem(good.id(), good.name(), good.price(), line.quantity()));
        }
        return items;
    }

    private Order toOrder(int id, String username, CreateOrderRequest request, List<OrderItem> items) {
        boolean isDelivery = request.delivery() == DeliveryType.DELIVERY;
        int itemsCount = items.stream().mapToInt(OrderItem::quantity).sum();
        int totalPrice = items.stream().mapToInt(item -> item.price() * item.quantity()).sum();
        return new Order(
                id,
                username,
                Instant.now().truncatedTo(ChronoUnit.SECONDS),
                StringUtils.hasText(request.email()) ? request.email().trim() : null,
                request.phone().trim(),
                request.delivery(),
                isDelivery ? request.address().trim() : null,
                request.payment(),
                request.packaging(),
                items,
                itemsCount,
                totalPrice);
    }
}
