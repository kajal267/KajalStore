package com.kajal.Ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;

public class AdminDashboardResponse {

    private long totalUsers;
    private long totalProducts;
    private long totalOrders;
    private BigDecimal totalOrderValue;

    private List<AdminOrderSummaryResponse> recentOrders;

    public AdminDashboardResponse(
            long totalUsers,
            long totalProducts,
            long totalOrders,
            BigDecimal totalOrderValue,
            List<AdminOrderSummaryResponse> recentOrders) {

        this.totalUsers = totalUsers;
        this.totalProducts = totalProducts;
        this.totalOrders = totalOrders;
        this.totalOrderValue = totalOrderValue;
        this.recentOrders = recentOrders;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public BigDecimal getTotalOrderValue() {
        return totalOrderValue;
    }

    public List<AdminOrderSummaryResponse> getRecentOrders() {
        return recentOrders;
    }
}
