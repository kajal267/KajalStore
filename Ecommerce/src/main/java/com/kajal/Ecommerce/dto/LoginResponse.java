package com.kajal.Ecommerce.dto;

public class LoginResponse {

    private final String token;
    private final String tokenType;
    private final String email;
    private final String role;

    public LoginResponse(
            String token,
            String email,
            String role) {
        this.token = token;
        this.tokenType = "Bearer";
        this.email = email;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }
}