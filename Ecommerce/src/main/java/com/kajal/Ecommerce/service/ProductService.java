package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.entity.Category;
import com.kajal.Ecommerce.entity.Product;
import com.kajal.Ecommerce.repository.CategoryRepository;
import com.kajal.Ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public Product createProduct(Product product) {

        validateProduct(product);

        Long categoryId = product.getCategory().getId();

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Category not found: " + categoryId
                        ));

        product.setCategory(category);

        return productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product not found: " + id
                        ));
    }

    @Transactional(readOnly = true)
    public List<Product> searchProducts(String name) {
        if (name == null || name.isBlank()) {
            return getAllProducts();
        }

        return productRepository
                .findByNameContainingIgnoreCase(name.trim());
    }

    @Transactional(readOnly = true)
    public List<Product> getProductsByCategory(Long categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new IllegalArgumentException(
                    "Category not found: " + categoryId
            );
        }

        return productRepository.findByCategoryId(categoryId);
    }

    public Product updateProduct(Long id, Product updatedProduct) {

        Product existingProduct = getProductById(id);

        validateProduct(updatedProduct);

        Long categoryId = updatedProduct.getCategory().getId();

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Category not found: " + categoryId
                        ));

        existingProduct.setName(updatedProduct.getName().trim());
        existingProduct.setDescription(
                updatedProduct.getDescription()
        );
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setStockQuantity(
                updatedProduct.getStockQuantity()
        );
        existingProduct.setImageUrl(updatedProduct.getImageUrl());
        existingProduct.setCategory(category);

        return productRepository.save(existingProduct);
    }

    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }

    private void validateProduct(Product product) {

        if (product == null) {
            throw new IllegalArgumentException(
                    "Product data is required"
            );
        }

        if (product.getName() == null
                || product.getName().isBlank()) {
            throw new IllegalArgumentException(
                    "Product name is required"
            );
        }

        if (product.getPrice() == null
                || product.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Product price must be greater than zero"
            );
        }

        if (product.getStockQuantity() == null
                || product.getStockQuantity() < 0) {
            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative"
            );
        }

        if (product.getCategory() == null
                || product.getCategory().getId() == null) {
            throw new IllegalArgumentException(
                    "Product category is required"
            );
        }
    }
}