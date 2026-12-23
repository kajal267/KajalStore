
package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.dto.AdminDashboardResponse;
import com.kajal.Ecommerce.dto.AdminOrderSummaryResponse;
import com.kajal.Ecommerce.entity.Order;
import com.kajal.Ecommerce.repository.OrderRepository;
import com.kajal.Ecommerce.repository.ProductRepository;
import com.kajal.Ecommerce.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {

        long totalUsers = userRepository.count();

        long totalProducts = productRepository.count();

        long totalOrders = orderRepository.count();

        BigDecimal totalOrderValue =
                orderRepository.getTotalOrderValue();

        if (totalOrderValue == null) {
            totalOrderValue = BigDecimal.ZERO;
        }

        List<AdminOrderSummaryResponse> recentOrders =
                orderRepository.findTop5ByOrderByCreatedAtDesc()
                        .stream()
                        .map(this::convertToSummary)
                        .collect(Collectors.toList());

        return new AdminDashboardResponse(
                totalUsers,
                totalProducts,
                totalOrders,
                totalOrderValue,
                recentOrders
        );
    }

    private AdminOrderSummaryResponse convertToSummary(Order order) {

        return new AdminOrderSummaryResponse(
                order.getId(),
                order.getUser().getFullName(),
                order.getUser().getEmail(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getCreatedAt()
        );
    }
}
