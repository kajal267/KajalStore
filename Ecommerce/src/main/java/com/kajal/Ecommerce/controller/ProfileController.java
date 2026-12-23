
package com.kajal.Ecommerce.controller;

import com.kajal.Ecommerce.dto.ProfileResponse;
import com.kajal.Ecommerce.dto.ProfileUpdateRequest;
import com.kajal.Ecommerce.entity.User;
import com.kajal.Ecommerce.repository.UserRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserRepository userRepository;

    public ProfileController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private User getCurrentUser(Authentication authentication) {

        if (authentication == null ||
                authentication.getName() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please login first."
            );
        }

        return userRepository.findByEmailIgnoreCase(
                authentication.getName()
        ).orElseThrow(() ->
                new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                )
        );
    }

    private ProfileResponse convertToResponse(User user) {

        return new ProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getShippingAddress(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }

    // Get logged-in customer profile
    @GetMapping
    public ProfileResponse getProfile(
            Authentication authentication) {

        User user = getCurrentUser(authentication);

        return convertToResponse(user);
    }

    // Update logged-in customer profile
    @PutMapping
    public ProfileResponse updateProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest request) {

        User user = getCurrentUser(authentication);

        user.setFullName(request.getFullName().trim());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setShippingAddress(request.getShippingAddress());

        User updatedUser = userRepository.save(user);

        return convertToResponse(updatedUser);
    }
}
