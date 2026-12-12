package ru.spbstu.gadgethub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import ru.spbstu.gadgethub.model.Product;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.List;

@Service
public class GoodsService {
    private final List<Product> products;

    public GoodsService(ObjectMapper objectMapper) throws IOException {
        try (var input = new ClassPathResource("goods.json").getInputStream()) {
            products = objectMapper.readValue(input, new TypeReference<>() {});
        }
    }

    public List<Product> findAll() {
        return products;
    }

    public Product findById(int id) {
        return products.stream().filter(product -> product.id() == id).findFirst().orElse(null);
    }

    public List<String> categories() {
        return products.stream().map(Product::category).distinct().sorted().toList();
    }

    public List<String> colors() {
        return products.stream().map(Product::color).distinct().sorted().toList();
    }
}
