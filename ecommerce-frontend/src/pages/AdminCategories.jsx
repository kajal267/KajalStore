
import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await api.get("/categories");
            setCategories(response.data);
            setError("");
        } catch (err) {
            setError("Failed to load categories.");
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName("");
        setDescription("");
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        const categoryData = {
            name: name.trim(),
            description: description.trim()
        };

        if (!categoryData.name) {
            setError("Category name is required.");
            return;
        }

        try {
            if (editingId) {
                await api.put(`/categories/${editingId}`, categoryData);
                setMessage("Category updated successfully!");
            } else {
                await api.post("/categories", categoryData);
                setMessage("Category added successfully!");
            }

            resetForm();
            await fetchCategories();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save category. Please try again."
            );
        }
    };

    const handleEdit = (category) => {
        setEditingId(category.id);
        setName(category.name || "");
        setDescription(category.description || "");
        setMessage("");
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmed) return;

        setMessage("");
        setError("");

        try {
            await api.delete(`/categories/${id}`);
            setMessage("Category deleted successfully!");
            await fetchCategories();

            if (editingId === id) {
                resetForm();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete category. It may contain products."
            );
        }
    };

    return (
        <div className="admin-categories-container">
            <h1>Category Management</h1>
            <p>Manage your store product categories.</p>

            {message && (
                <div className="success-message">{message}</div>
            )}

            {error && (
                <div className="error-message">{error}</div>
            )}

            <div className="category-form-container">
                <h2>
                    {editingId ? "Edit Category" : "Add New Category"}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Category Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter category name"
                            maxLength="150"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter category description"
                            rows="4"
                            maxLength="1000"
                        />
                    </div>

                    <div className="category-form-actions">
                        <button type="submit">
                            {editingId ? "Update Category" : "Add Category"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="category-list-container">
                <h2>All Categories</h2>

                {loading ? (
                    <p>Loading categories...</p>
                ) : categories.length === 0 ? (
                    <p>No categories found.</p>
                ) : (
                    <div className="category-table-wrapper">
                        <table className="category-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {categories.map((category) => (
                                <tr key={category.id}>
                                    <td>{category.id}</td>
                                    <td>{category.name}</td>
                                    <td>
                                        {category.description || "-"}
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => handleEdit(category)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(category.id)}
                                            className="delete-category-btn"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminCategories;
