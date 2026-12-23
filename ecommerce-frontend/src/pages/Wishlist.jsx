
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Wishlist() {
    const navigate = useNavigate();

    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchWishlist = async () => {
        try {
            const response = await api.get("/wishlist");
            setWishlist(response.data);
        } catch (err) {
            console.error("Wishlist error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load wishlist."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchWishlist();
    }, [navigate]);

    const removeFromWishlist = async (productId) => {
        try {
            await api.delete(`/wishlist/${productId}`);

            setWishlist((previous) =>
                previous.filter(
                    (item) => item.productId !== productId
                )
            );
        } catch (err) {
            console.error("Remove wishlist error:", err);
            setError("Unable to remove product from wishlist.");
        }
    };

    const moveToCart = async (productId) => {
        try {
            await api.post("/cart/items", {
                productId: productId,
                quantity: 1
            });

            // Remove product from wishlist after successfully adding to cart
            await api.delete(`/wishlist/${productId}`);
            window.dispatchEvent(new Event("wishlistChange"));

            // Refresh wishlist display
            setWishlist((previousWishlist) =>
                previousWishlist.filter(
                    (item) => item.productId !== productId
                )
            );

            alert("Product successfully moved to cart!");
        } catch (error) {
            console.error("Move to cart error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to move product to cart."
            );
        }
    };

    if (loading) {
        return <h2 className="message">Loading wishlist...</h2>;
    }

    return (
        <div className="wishlist-container">
            <h1>My Wishlist ❤️</h1>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {wishlist.length === 0 ? (
                <div className="empty-wishlist">
                    <h2>Your wishlist is empty</h2>
                    <p>Save products you love for later!</p>

                    <button onClick={() => navigate("/products")}>
                        Explore Products
                    </button>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {wishlist.map((item) => (
                        <div
                            className="wishlist-card"
                            key={item.id}
                        >
                            <img
                                src={item.imageUrl}
                                alt={item.productName}
                            />

                            <h3>{item.productName}</h3>

                            <p>{item.description}</p>

                            <h3>
                                ₹{Number(item.price).toFixed(2)}
                            </h3>

                            <p>
                                {item.stockQuantity > 0
                                    ? "In Stock"
                                    : "Out of Stock"}
                            </p>

                            <button
                                onClick={() =>
                                    moveToCart(item.productId)
                                }
                                disabled={item.stockQuantity <= 0}
                            >
                                Move to Cart
                            </button>

                            <button
                                className="remove-wishlist-btn"
                                onClick={() =>
                                    removeFromWishlist(item.productId)
                                }
                            >

                                Remove ❤️
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Wishlist;
