package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.dto.OrderRequest;
import com.kajal.Ecommerce.entity.Cart;
import com.kajal.Ecommerce.entity.CartItem;
import com.kajal.Ecommerce.entity.Order;
import com.kajal.Ecommerce.entity.OrderItem;
import com.kajal.Ecommerce.entity.Product;
import com.kajal.Ecommerce.entity.User;
import com.kajal.Ecommerce.repository.CartItemRepository;
import com.kajal.Ecommerce.repository.OrderRepository;
import com.kajal.Ecommerce.repository.ProductRepository;
import com.kajal.Ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.kajal.Ecommerce.dto.OrderResponse;
import com.kajal.Ecommerce.dto.OrderItemResponse;
import java.util.stream.Collectors;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartService cartService;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(
            OrderRepository orderRepository,
            CartService cartService,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.cartService = cartService;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Order placeOrder(String email, OrderRequest request) {

        // 1. Only COD checkout is enabled in this first version.
        if (!"COD".equals(request.getPaymentMethod())) {
            throw new IllegalArgumentException(
                    "Online payment is not enabled yet. Please select COD."
            );
        }

        // 2. Find the authenticated customer.
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        // 3. Get the customer's cart.
        Cart cart = cartService.getOrCreateCart(email);

        // 4. Get cart items.
        List<CartItem> cartItems =
                cartItemRepository.findByCartId(cart.getId());

        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Your cart is empty");
        }

        // 5. Create the order.
        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(request.getShippingAddress());
        order.setPaymentMethod("COD");
        order.setPaymentStatus("PENDING");
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;

        // 6. Validate stock and create order items.
        for (CartItem cartItem : cartItems) {

            Product product = productRepository.findById(
                    cartItem.getProduct().getId()
            ).orElseThrow(() ->
                    new IllegalArgumentException("Product not found"));

            int quantity = cartItem.getQuantity();

            if (product.getStockQuantity() < quantity) {
                throw new IllegalArgumentException(
                        "Insufficient stock for product: "
                                + product.getName()
                );
            }

            // Reduce product stock.
            product.setStockQuantity(
                    product.getStockQuantity() - quantity
            );

            productRepository.save(product);

            // Use the cart price as the order price snapshot.
            BigDecimal itemPrice = cartItem.getPriceAtAddition();

            BigDecimal lineTotal = itemPrice.multiply(
                    BigDecimal.valueOf(quantity)
            );

            totalAmount = totalAmount.add(lineTotal);

            // Create order item.
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(quantity);
            orderItem.setPrice(itemPrice);

            order.getItems().add(orderItem);
        }

        // 7. Set the final order amount.
        order.setTotalAmount(totalAmount);

        // 8. Save order and its items.
        Order savedOrder = orderRepository.save(order);

        // 9. Clear cart after successful order creation.
        cartItemRepository.deleteByCartId(cart.getId());

        return savedOrder;
    }
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {

        // Find logged-in user
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        // Get all orders belonging to this user
        List<Order> orders =
                orderRepository.findByUserOrderByCreatedAtDesc(user);

        // Convert Order entities into response DTOs
        return orders.stream()
                .map(order -> {

                    List<OrderItemResponse> items =
                            order.getItems().stream()
                                    .map(item -> new OrderItemResponse(
                                            item.getProduct().getId(),
                                            item.getProduct().getName(),
                                            item.getQuantity(),
                                            item.getPrice()
                                    ))
                                    .collect(Collectors.toList());

                    return new OrderResponse(
                            order.getId(),
                            order.getTotalAmount(),
                            order.getStatus(),
                            order.getPaymentMethod(),
                            order.getPaymentStatus(),
                            order.getShippingAddress(),
                            order.getCreatedAt(),
                            items
                    );
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderDetails(String email, Long orderId) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Order order = orderRepository.findByIdAndUser(orderId, user)
                .orElseThrow(() ->
                        new IllegalArgumentException("Order not found"));

        List<OrderItemResponse> items = order.getItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getPrice()
                ))
                .collect(Collectors.toList());

        return new OrderResponse(
                order.getId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getShippingAddress(),
                order.getCreatedAt(),
                items
        );
    }

}
