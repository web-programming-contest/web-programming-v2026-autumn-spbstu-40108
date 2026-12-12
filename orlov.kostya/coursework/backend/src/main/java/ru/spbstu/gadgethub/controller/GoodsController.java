package ru.spbstu.gadgethub.controller;

import ru.spbstu.gadgethub.model.Product;
import ru.spbstu.gadgethub.service.GoodsService;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goods")
public class GoodsController {
    private final GoodsService goodsService;

    public GoodsController(GoodsService goodsService) {
        this.goodsService = goodsService;
    }

    @GetMapping
    public List<Product> goods(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) Integer minPrice,
            @RequestParam(required = false) Integer maxPrice,
            @RequestParam(defaultValue = "new") String sort,
            @RequestParam(defaultValue = "desc") String direction) {
        Comparator<Product> comparator;
        if ("price".equals(sort)) {
            comparator = Comparator.comparingInt(Product::price);
        } else if ("rating".equals(sort)) {
            comparator = Comparator.comparingDouble(Product::rating);
        } else {
            comparator = Comparator.comparing(Product::isNew).reversed();
        }
        if ("desc".equals(direction)) {
            comparator = comparator.reversed();
        }

        return goodsService.findAll().stream()
                .filter(product -> category == null || category.isBlank() || product.category().equals(category))
                .filter(product -> color == null || color.isBlank() || product.color().equals(color))
                .filter(product -> minPrice == null || product.price() >= minPrice)
                .filter(product -> maxPrice == null || product.price() <= maxPrice)
                .sorted(comparator)
                .toList();
    }

    @GetMapping("/filters")
    public Map<String, List<String>> filters() {
        return Map.of("categories", goodsService.categories(), "colors", goodsService.colors());
    }
}
