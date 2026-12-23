
package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.entity.Product;
import com.kajal.Ecommerce.entity.User;
import com.kajal.Ecommerce.entity.WishlistItem;
import com.kajal.Ecommerce.repository.ProductRepository;
import com.kajal.Ecommerce.repository.UserRepository;
import com.kajal.Ecommerce.repository.WishlistRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    // Get customer wishlist
    @Transactional(readOnly = true)
    public List<WishlistItem> getWishlist(String email) {

        User user = getUser(email);

        return wishlistRepository
                .findByUserOrderByCreatedAtDesc(user);
    }

    // Add product to wishlist
    public WishlistItem addToWishlist(
            String email,
            Long productId) {

        User user = getUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        if (wishlistRepository.existsByUserIdAndProductId(
                user.getId(), productId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Product already exists in wishlist"
            );
        }

        WishlistItem item = new WishlistItem();

        item.setUser(user);
        item.setProduct(product);

        return wishlistRepository.save(item);
    }

    // Remove product from wishlist
    public void removeFromWishlist(
            String email,
            Long productId) {

        User user = getUser(email);

        if (!wishlistRepository.existsByUserIdAndProductId(
                user.getId(), productId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found in wishlist"
            );
        }

        wishlistRepository.deleteByUserIdAndProductId(
                user.getId(), productId
        );
    }

    private User getUser(String email) {

        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );
    }
}
