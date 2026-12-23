
package com.kajal.Ecommerce.controller;

import com.kajal.Ecommerce.entity.Order;
import com.kajal.Ecommerce.repository.OrderRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderRepository orderRepository;

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "CONFIRMED",
            "SHIPPED",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED"
    );

    public AdminOrderController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getAllOrders() {

        List<Map<String, Object>> orders =
                orderRepository.findAllByOrderByCreatedAtDesc()
                        .stream()
                        .map(order -> Map.<String, Object>of(
                                "id", order.getId(),
                                "customerName", order.getUser().getFullName(),
                                "customerEmail", order.getUser().getEmail(),
                                "totalAmount", order.getTotalAmount(),
                                "status", order.getStatus(),
                                "paymentMethod", order.getPaymentMethod(),
                                "paymentStatus", order.getPaymentStatus(),
                                "shippingAddress", order.getShippingAddress(),
                                "createdAt", order.getCreatedAt()
                        ))
                        .toList();

        return ResponseEntity.ok(orders);
    }

    @PatchMapping("/{orderId}/status")
    @Transactional
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> request) {

        String newStatus = request.get("status");

        if (newStatus == null ||
                !ALLOWED_STATUSES.contains(newStatus)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid order status"));
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Order not found"));

        String currentStatus = order.getStatus();

        if ("CANCELLED".equals(currentStatus) ||
                "DELIVERED".equals(currentStatus)) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "This order can no longer be updated"
                    ));
        }

        if (!isValidTransition(currentStatus, newStatus)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid order status transition"));
        }


// Restore product stock when an order is cancelled
        if ("CANCELLED".equals(newStatus)) {

            for (var item : order.getItems()) {

                var product = item.getProduct();

                int currentStock = product.getStockQuantity();
                int orderedQuantity = item.getQuantity();

                product.setStockQuantity(
                        currentStock + orderedQuantity
                );
            }
        }

// Update order status
        order.setStatus(newStatus);

        orderRepository.save(order);



        return ResponseEntity.ok(Map.of(
                "message", "Order status updated successfully",
                "orderId", order.getId(),
                "status", order.getStatus()
        ));
    }

    private boolean isValidTransition(String current, String next) {

        if ("CANCELLED".equals(next)) {
            return true;
        }

        return switch (current) {
            case "PENDING" -> "CONFIRMED".equals(next);
            case "CONFIRMED" -> "SHIPPED".equals(next);
            case "SHIPPED" -> "OUT_FOR_DELIVERY".equals(next);
            case "OUT_FOR_DELIVERY" -> "DELIVERED".equals(next);
            default -> false;
        };
    }
}
