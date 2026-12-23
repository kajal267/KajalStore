
package com.kajal.Ecommerce.repository;

import com.kajal.Ecommerce.entity.Order;
import com.kajal.Ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    // Customer: get logged-in user's orders
    List<Order> findByUserOrderByCreatedAtDesc(User user);

    // Customer: get a specific order belonging to the logged-in user
    Optional<Order> findByIdAndUser(Long id, User user);

    // Admin Dashboard: calculate total order value
    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.status <> 'CANCELLED'")
    BigDecimal getTotalOrderValue();

    // Admin Dashboard: get latest 5 orders
    List<Order> findTop5ByOrderByCreatedAtDesc();

    // Admin Order Management: get all orders
    List<Order> findAllByOrderByCreatedAtDesc();
}
