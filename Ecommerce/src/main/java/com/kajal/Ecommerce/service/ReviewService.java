
package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.dto.ReviewRequest;
import com.kajal.Ecommerce.dto.ReviewResponse;
import com.kajal.Ecommerce.entity.Product;
import com.kajal.Ecommerce.entity.Review;
import com.kajal.Ecommerce.entity.User;
import com.kajal.Ecommerce.repository.ProductRepository;
import com.kajal.Ecommerce.repository.ReviewRepository;
import com.kajal.Ecommerce.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Get all reviews for a product
    @Transactional(readOnly = true)
    public List<ReviewResponse> getProductReviews(Long productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"
            );
        }

        return reviewRepository
                .findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Add a review
    @Transactional
    public ReviewResponse addReview(
            String email,
            Long productId,
            ReviewRequest request) {

        User user = getUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"
                ));

        if (reviewRepository.existsByUserIdAndProductId(
                user.getId(), productId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already reviewed this product"
            );
        }

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment().trim());

        return convertToResponse(reviewRepository.save(review));
    }

    // Update own review
    @Transactional
    public ReviewResponse updateReview(
            String email,
            Long reviewId,
            ReviewRequest request) {

        User user = getUser(email);

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"
                ));

        if (!review.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only update your own review"
            );
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment().trim());

        return convertToResponse(reviewRepository.save(review));
    }

    // Delete own review
    @Transactional
    public void deleteReview(String email, Long reviewId) {

        User user = getUser(email);

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"
                ));

        if (!review.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only delete your own review"
            );
        }

        reviewRepository.delete(review);
    }

    // Get average rating
    @Transactional(readOnly = true)
    public Double getAverageRating(Long productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"
            );
        }

        Double average = reviewRepository.getAverageRating(productId);

        return average != null ? average : 0.0;
    }

    // Get review count
    @Transactional(readOnly = true)
    public long getReviewCount(Long productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"
            );
        }

        return reviewRepository.countByProductId(productId);
    }

    private User getUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private ReviewResponse convertToResponse(Review review) {

        return new ReviewResponse(
                review.getId(),
                review.getProduct().getId(),
                review.getUser().getId(),
                review.getUser().getFullName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt(),
                review.getUpdatedAt()
        );
    }
}
