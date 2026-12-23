
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function ProductCard({ product }) {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const addToWishlist = async () => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        try {
            setSaving(true);
            setMessage("");

            await api.post(`/wishlist/${product.id}`);
            window.dispatchEvent(new Event("wishlistChange"));

            setMessage("❤️ Added to Wishlist!");

        } catch (err) {
            console.error("Wishlist error:", err);

            if (err.response?.status === 409) {
                setMessage("Already in your Wishlist ❤️");
            } else {
                setMessage(
                    err.response?.data?.message ||
                    "Unable to add to Wishlist."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="product-card">

            <img
                src={
                    product.imageUrl ||
                    "https://placehold.co/300x220?text=Product"
                }
                alt={product.name}
            />

            <div className="product-info">

                <h3>{product.name}</h3>

                <p className="price">
                    ₹{Number(product.price).toFixed(2)}
                </p>

                <p>
                    Category: {product.category?.name || "General"}
                </p>

                <p>
                    Available stock: {product.stockQuantity}
                </p>

                <Link
                    to={`/products/${product.id}`}
                    className="view-btn"
                >
                    View Details
                </Link>

                <button
                    type="button"
                    className="wishlist-btn"
                    onClick={addToWishlist}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "❤️ Add to Wishlist"}
                </button>

                {message && (
                    <p className="wishlist-message">
                        {message}
                    </p>
                )}

            </div>
        </div>
    );
}

export default ProductCard;
