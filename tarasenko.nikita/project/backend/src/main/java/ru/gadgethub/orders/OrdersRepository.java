package ru.gadgethub.orders;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;
import ru.gadgethub.storage.JsonFileRepository;
import tools.jackson.databind.json.JsonMapper;

import java.nio.file.Path;
import java.util.concurrent.CompletableFuture;
import java.util.function.IntFunction;

@Repository
public class OrdersRepository extends JsonFileRepository<Order> {

    public OrdersRepository(JsonMapper mapper, @Value("${app.data.dir}") String dataDir) {
        super(Path.of(dataDir, "orders.json"), mapper, Order[].class);
    }

    // Номер заказа выделяется под той же блокировкой, что и запись в файл.
    public CompletableFuture<Order> add(IntFunction<Order> orderWithId) {
        return modify(orders -> {
            int nextId = orders.stream().mapToInt(Order::id).max().orElse(0) + 1;
            Order order = orderWithId.apply(nextId);
            orders.add(order);
            return order;
        });
    }
}
