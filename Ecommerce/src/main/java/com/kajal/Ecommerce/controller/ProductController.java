package com.kajal.Ecommerce.controller;



import com.kajal.Ecommerce.dto.ProductRequest;
import com.kajal.Ecommerce.entity.Category;
import com.kajal.Ecommerce.entity.Product;
import com.kajal.Ecommerce.repository.CategoryRepository;
import com.kajal.Ecommerce.service.ProductService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final CategoryRepository categoryRepository;

    public ProductController(
            ProductService productService,
            CategoryRepository categoryRepository) {
        this.productService = productService;
        this.categoryRepository = categoryRepository;
    }

    // Convert request DTO into Product entity
    private Product convertToEntity(ProductRequest request) {

        Category category = categoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Category not found: "
                                        + request.getCategoryId()
                        ));

        Product product = new Product();

        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);

        return product;
    }

    // Create product - ADMIN only
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(
            @Valid @RequestBody ProductRequest request) {

        return productService.createProduct(
                convertToEntity(request)
        );
    }

    // Get all products - Public
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    // Get product by ID - Public
    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    // Search products - Public
    @GetMapping("/search")
    public List<Product> searchProducts(
            @RequestParam(required = false) String name) {

        return productService.searchProducts(name);
    }

    // Filter products by category - Public
    @GetMapping("/category/{categoryId}")
    public List<Product> getProductsByCategory(
            @PathVariable Long categoryId) {

        return productService.getProductsByCategory(categoryId);
    }

    // Update product - ADMIN only
    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {

        return productService.updateProduct(
                id,
                convertToEntity(request)
        );
    }

    // Delete product - ADMIN only
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
}
