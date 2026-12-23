
package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.dto.CartItemResponse;
import com.kajal.Ecommerce.dto.CartResponse;
import com.kajal.Ecommerce.entity.Cart;
import com.kajal.Ecommerce.entity.CartItem;
import com.kajal.Ecommerce.entity.Product;
import com.kajal.Ecommerce.repository.CartItemRepository;
import com.kajal.Ecommerce.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class CartItemService {

    private final CartService cartService;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public CartItemService(
            CartService cartService,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository) {

        this.cartService = cartService;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    // Add product to cart
    public CartItem addToCart(
            String email,
            Long productId,
            Integer quantity) {

        validateQuantity(quantity);

        if (productId == null) {
            throw new IllegalArgumentException(
                    "Product ID is required"
            );
        }

        Cart cart = cartService.getOrCreateCart(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product not found"
                        ));

        var existingItem =
                cartItemRepository.findByCartIdAndProductId(
                        cart.getId(),
                        productId
                );

        int newQuantity = existingItem
                .map(item -> item.getQuantity() + quantity)
                .orElse(quantity);

        validateStock(product, newQuantity);

        CartItem cartItem = existingItem.orElseGet(() -> {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setPriceAtAddition(product.getPrice());
            return item;
        });

        cartItem.setQuantity(newQuantity);

        return cartItemRepository.save(cartItem);
    }

    // Get cart items
    @Transactional(readOnly = true)
    public List<CartItem> getCartItems(String email) {

        Cart cart = cartService.getOrCreateCart(email);

        return cartItemRepository.findByCartId(cart.getId());
    }

    // Update product quantity
    public CartItem updateQuantity(
            String email,
            Long productId,
            Integer quantity) {

        validateQuantity(quantity);

        Cart cart = cartService.getOrCreateCart(email);

        CartItem item = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cart item not found"
                        ));

        validateStock(
                item.getProduct(),
                quantity
        );

        item.setQuantity(quantity);

        return cartItemRepository.save(item);
    }

    // Remove product from cart
    public void removeFromCart(
            String email,
            Long productId) {

        Cart cart = cartService.getOrCreateCart(email);

        CartItem item = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Cart item not found"
                        ));

        cartItemRepository.delete(item);
    }

    // Calculate cart total
    @Transactional(readOnly = true)
    public BigDecimal getCartTotal(String email) {

        List<CartItem> items = getCartItems(email);

        return items.stream()
                .map(item ->
                        item.getPriceAtAddition().multiply(
                                BigDecimal.valueOf(
                                        item.getQuantity()
                                )
                        )
                )
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // Build cart response
    @Transactional(readOnly = true)
    public CartResponse getCartResponse(String email) {

        List<CartItem> cartItems = getCartItems(email);

        List<CartItemResponse> responseItems =
                cartItems.stream()
                        .map(item -> {

                            BigDecimal unitPrice =
                                    item.getPriceAtAddition();

                            BigDecimal lineTotal =
                                    unitPrice.multiply(
                                            BigDecimal.valueOf(
                                                    item.getQuantity()
                                            )
                                    );

                            return new CartItemResponse(
                                    item.getProduct().getId(),
                                    item.getProduct().getName(),
                                    item.getQuantity(),
                                    unitPrice,
                                    lineTotal
                            );
                        })
                        .toList();

        BigDecimal total = responseItems.stream()
                .map(CartItemResponse::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(responseItems, total);
    }

    // Validate quantity
    private void validateQuantity(Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero"
            );
        }
    }

    // Validate available stock
    private void validateStock(
            Product product,
            Integer quantity) {

        if (product.getStockQuantity() == null ||
                quantity > product.getStockQuantity()) {

            throw new IllegalArgumentException(
                    "Insufficient product stock"
            );
        }
    }
}
