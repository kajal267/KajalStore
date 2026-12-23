
package com.kajal.Ecommerce.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record WishlistResponse(
        Long id,
        Long productId,
        String productName,
        String description,
        BigDecimal price,
        String imageUrl,
        Integer stockQuantity,
        String categoryName,
        LocalDateTime createdAt
) {
}
