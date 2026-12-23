
package com.kajal.Ecommerce.controller;

import com.kajal.Ecommerce.dto.WishlistResponse;
import com.kajal.Ecommerce.entity.WishlistItem;
import com.kajal.Ecommerce.service.WishlistService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public ResponseEntity<List<WishlistResponse>> getWishlist(
            Authentication authentication) {

        List<WishlistResponse> wishlist =
                wishlistService.getWishlist(authentication.getName())
                        .stream()
                        .map(this::convertToResponse)
                        .toList();

        return ResponseEntity.ok(wishlist);
    }

    @PostMapping("/{productId}")
    public ResponseEntity<WishlistResponse> addToWishlist(
            Authentication authentication,
            @PathVariable Long productId) {

        WishlistItem item = wishlistService.addToWishlist(
                authentication.getName(),
                productId
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertToResponse(item));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Map<String, String>> removeFromWishlist(
            Authentication authentication,
            @PathVariable Long productId) {

        wishlistService.removeFromWishlist(
                authentication.getName(),
                productId
        );

        return ResponseEntity.ok(
                Map.of("message", "Product removed from wishlist")
        );
    }

    private WishlistResponse convertToResponse(WishlistItem item) {

        var product = item.getProduct();

        return new WishlistResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.getStockQuantity(),
                product.getCategory().getName(),
                item.getCreatedAt()
        );
    }
}
