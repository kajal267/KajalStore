package com.kajal.Ecommerce.controller;


import com.kajal.Ecommerce.dto.OrderRequest;
import com.kajal.Ecommerce.entity.Order;
import com.kajal.Ecommerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.kajal.Ecommerce.dto.OrderResponse;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<Order> placeOrder(
            Authentication authentication,
            @Valid @RequestBody OrderRequest request) {

        String email = authentication.getName();

        Order order = orderService.placeOrder(email, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(order);
    }
    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            Authentication authentication) {

        String email = authentication.getName();

        List<OrderResponse> orders =
                orderService.getMyOrders(email);

        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderDetails(
            Authentication authentication,
            @PathVariable Long orderId) {

        String email = authentication.getName();

        OrderResponse order =
                orderService.getOrderDetails(email, orderId);

        return ResponseEntity.ok(order);
    }

}

