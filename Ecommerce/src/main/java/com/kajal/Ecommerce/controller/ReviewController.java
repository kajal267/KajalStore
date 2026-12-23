
package com.kajal.Ecommerce.controller;

import com.kajal.Ecommerce.dto.ReviewRequest;
import com.kajal.Ecommerce.dto.ReviewResponse;
import com.kajal.Ecommerce.service.ReviewService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // Get all reviews for a product
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponse>> getProductReviews(
            @PathVariable Long productId) {

        return ResponseEntity.ok(
                reviewService.getProductReviews(productId)
        );
    }

    // Add a review
    @PostMapping("/product/{productId}")
    public ResponseEntity<ReviewResponse> addReview(
            Authentication authentication,
            @PathVariable Long productId,
            @Valid @RequestBody ReviewRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.addReview(
                        authentication.getName(),
                        productId,
                        request
                ));
    }

    // Update own review
    @PutMapping("/{reviewId}")
    public ResponseEntity<ReviewResponse> updateReview(
            Authentication authentication,
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request) {

        return ResponseEntity.ok(
                reviewService.updateReview(
                        authentication.getName(),
                        reviewId,
                        request
                )
        );
    }

    // Delete own review
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Map<String, String>> deleteReview(
            Authentication authentication,
            @PathVariable Long reviewId) {

        reviewService.deleteReview(
                authentication.getName(),
                reviewId
        );

        return ResponseEntity.ok(
                Map.of("message", "Review deleted successfully")
        );
    }

    // Get average product rating
    @GetMapping("/product/{productId}/average")
    public ResponseEntity<Map<String, Object>> getAverageRating(
            @PathVariable Long productId) {

        return ResponseEntity.ok(
                Map.of(
                        "averageRating",
                        reviewService.getAverageRating(productId),
                        "reviewCount",
                        reviewService.getReviewCount(productId)
                )
        );
    }
}
