
package com.kajal.Ecommerce.controller;

import com.kajal.Ecommerce.dto.CartRequest;
import com.kajal.Ecommerce.dto.CartResponse;
import com.kajal.Ecommerce.service.CartItemService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartItemService cartItemService;

    public CartController(CartItemService cartItemService) {
        this.cartItemService = cartItemService;
    }

    // Add product to cart
    @PostMapping("/items")
    public ResponseEntity<CartResponse> addToCart(
            Authentication authentication,
            @Valid @RequestBody CartRequest request) {

        String email = authentication.getName();

        cartItemService.addToCart(
                email,
                request.getProductId(),
                request.getQuantity()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cartItemService.getCartResponse(email));
    }

    // View cart
    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            Authentication authentication) {

        return ResponseEntity.ok(
                cartItemService.getCartResponse(
                        authentication.getName()
                )
        );
    }

    // Get cart total
    @GetMapping("/total")
    public ResponseEntity<BigDecimal> getCartTotal(
            Authentication authentication) {

        return ResponseEntity.ok(
                cartItemService.getCartTotal(
                        authentication.getName()
                )
        );
    }

    // Update cart item quantity
    @PutMapping("/items")
    public ResponseEntity<CartResponse> updateCartItem(
            Authentication authentication,
            @Valid @RequestBody CartRequest request) {

        String email = authentication.getName();

        cartItemService.updateQuantity(
                email,
                request.getProductId(),
                request.getQuantity()
        );

        return ResponseEntity.ok(
                cartItemService.getCartResponse(email)
        );
    }

    // Remove product from cart
    @DeleteMapping("/items/{productId}")
    public ResponseEntity<CartResponse> removeCartItem(
            Authentication authentication,
            @PathVariable Long productId) {

        String email = authentication.getName();

        cartItemService.removeFromCart(email, productId);

        return ResponseEntity.ok(
                cartItemService.getCartResponse(email)
        );
    }
}
