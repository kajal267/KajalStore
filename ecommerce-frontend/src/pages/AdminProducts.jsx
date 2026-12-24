
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const emptyForm = {
    name: "",
    description: "",
    price: "",
    stockQuantity: "",
    imageUrl: "",
    categoryId: ""
};

function AdminProducts() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [uploadingImage, setUploadingImage] = useState(false);

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        loadData();
    }, [navigate]);

    const loadData = async () => {
        try {
            const [productResponse, categoryResponse] =
                await Promise.all([
                    api.get("/products"),
                    api.get("/categories")
                ]);

            setProducts(productResponse.data);
            setCategories(categoryResponse.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                window.dispatchEvent(new Event("authChange"));
                navigate("/login");
            } else if (err.response?.status === 403) {
                setError("Access denied. Admin permission required.");
            } else {
                setError("Unable to load products and categories.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleEdit = (product) => {
        setEditingId(product.id);

        setForm({
            name: product.name || "",
            description: product.description || "",
            price: product.price ?? "",
            stockQuantity: product.stockQuantity ?? "",
            imageUrl: product.imageUrl || "",
            categoryId: product.category?.id
                ? String(product.category.id)
                : ""
        });

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setError("");
        setMessage("");
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            if (!form.categoryId) {
                setError("Please select a category.");
                return;
            }

            // Upload image if selected
            const uploadedImageUrl = await uploadImage();

            const requestData = {
                name: form.name.trim(),
                description: form.description,
                price: Number(form.price),
                stockQuantity: Number(form.stockQuantity),
                imageUrl: uploadedImageUrl,
                categoryId: Number(form.categoryId)
            };

            console.log("Sending product data:", requestData);

            if (editingId) {
                const response = await api.put(
                    `/products/${editingId}`,
                    requestData
                );

                console.log("Update response:", response.data);
                setMessage("Product updated successfully!");

            } else {
                const response = await api.post(
                    "/products",
                    requestData
                );

                console.log("Create response:", response.data);
                setMessage("Product added successfully!");
            }

            // Clear form
            setForm(emptyForm);
            setEditingId(null);
            setSelectedImage(null);
            setImagePreview("");

            // Reload products
            const response = await api.get("/products");

            setProducts(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error("PRODUCT SAVE ERROR:", err);
            console.error("STATUS:", err.response?.status);
            console.error("BACKEND RESPONSE:", err.response?.data);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Unable to save product."
            );

        } finally {
            setSaving(false);
        }
    };


    const handleDelete = async (productId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await api.delete(`/products/${productId}`);

            setProducts(previous =>
                previous.filter(product => product.id !== productId)
            );

            setMessage("Product deleted successfully!");

            if (editingId === productId) {
                resetForm();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png"].includes(file.type)) {
            setError("Only JPG and PNG images are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must not exceed 5 MB.");
            return;
        }

        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
        setError("");
    };
    const uploadImage = async () => {
        if (!selectedImage) {
            return form.imageUrl;
        }

        const formData = new FormData();
        formData.append("file", selectedImage);

        setUploadingImage(true);

        try {
            const response = await api.post(
                "/admin/uploads/images",
                formData,

            );

            return response.data.imageUrl;

        } finally {
            setUploadingImage(false);
        }
    };

    if (loading) {
        return <h2>Loading products...</h2>;
    }

    return (
        <div className="admin-container">

            <h1>Admin Product Management</h1>

            <button
                type="button"
                onClick={() => navigate("/admin")}
            >
                Back to Dashboard
            </button>

            <div className="product-form-container">

                <h2>
                    {editingId ? "Edit Product" : "Add New Product"}
                </h2>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {message && (
                    <p className="success-message">{message}</p>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Product Name</label>
                    <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        maxLength="150"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        maxLength="2000"
                    />

                    <label>Price (₹)</label>
                    <input
                        type="number"
                        name="price"
                        value={form.price}
                        onChange={handleChange}
                        min="0.01"
                        step="0.01"
                        required
                    />

                    <label>Stock Quantity</label>
                    <input
                        type="number"
                        name="stockQuantity"
                        value={form.stockQuantity}
                        onChange={handleChange}
                        min="0"
                        step="1"
                        required
                    />

                    <label>Upload Product Image</label>

                    <input
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={handleImageChange}
                    />

                    {imagePreview && (
                        <div className="image-preview">
                            <p>Selected Image Preview:</p>
                            <img src={imagePreview} alt="Product preview" />
                        </div>
                    )}

                    {!selectedImage && form.imageUrl && (
                        <div className="image-preview">
                            <p>Current Product Image:</p>
                            <img src={form.imageUrl} alt="Current product" />
                        </div>
                    )}

                    <label>Category</label>
                    <select
                        name="categoryId"
                        value={form.categoryId}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Category</option>

                        {categories.map(category => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <div className="product-form-actions">


                        <button type="submit" disabled={saving || uploadingImage}>
                            {uploadingImage
                                ? "Uploading Image..."
                                : saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Product"
                                        : "Add Product"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                            >
                                Cancel Edit
                            </button>
                        )}

                    </div>
                </form>
            </div>

            <h2>All Products ({products.length})</h2>

            {products.length === 0 ? (
                <p>No products available.</p>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-table">

                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {products.map(product => (
                            <tr key={product.id}>
                                <td>#{product.id}</td>

                                <td>{product.name}</td>

                                <td>
                                    {product.category?.name || "N/A"}
                                </td>

                                <td>
                                    ₹{Number(product.price).toFixed(2)}
                                </td>

                                <td>{product.stockQuantity}</td>

                                <td>
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(product)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(product.id)}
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
    );
}

export default AdminProducts;
