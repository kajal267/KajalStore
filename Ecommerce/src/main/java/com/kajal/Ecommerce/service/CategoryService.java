package com.kajal.Ecommerce.service;

import com.kajal.Ecommerce.entity.Category;
import com.kajal.Ecommerce.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public Category createCategory(Category category) {

        if (category.getName() == null
                || category.getName().isBlank()) {
            throw new IllegalArgumentException(
                    "Category name is required"
            );
        }

        if (categoryRepository.existsByNameIgnoreCase(
                category.getName().trim())) {
            throw new IllegalArgumentException(
                    "Category already exists"
            );
        }

        category.setName(category.getName().trim());

        return categoryRepository.save(category);
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Category not found"
                        ));
    }

    public Category updateCategory(
            Long id, Category updatedCategory) {

        Category existingCategory = getCategoryById(id);

        String newName = updatedCategory.getName();

        if (newName == null || newName.isBlank()) {
            throw new IllegalArgumentException(
                    "Category name is required"
            );
        }

        newName = newName.trim();

        if (!existingCategory.getName().equalsIgnoreCase(newName)
                && categoryRepository.existsByNameIgnoreCase(newName)) {
            throw new IllegalArgumentException(
                    "Category already exists"
            );
        }

        existingCategory.setName(newName);
        existingCategory.setDescription(
                updatedCategory.getDescription()
        );

        return categoryRepository.save(existingCategory);
    }

    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);
        categoryRepository.delete(category);
    }
}
