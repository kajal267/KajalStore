
package com.kajal.Ecommerce.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AdminOrderSummaryResponse {

    private Long id;
    private String customerName;
    private String customerEmail;
    private BigDecimal totalAmount;
    private String status;
    private String paymentMethod;
    private LocalDateTime createdAt;

    public AdminOrderSummaryResponse(
            Long id,
            String customerName,
            String customerEmail,
            BigDecimal totalAmount,
            String status,
            String paymentMethod,
            LocalDateTime createdAt) {

        this.id = id;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.totalAmount = totalAmount;
        this.status = status;
        this.paymentMethod = paymentMethod;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
