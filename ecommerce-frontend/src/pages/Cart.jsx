
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Cart() {
    const navigate = useNavigate();

    const [cart, setCart] = useState({
        items: [],
        total: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchCart = async () => {
        try {
            const response = await api.get("/cart");
            setCart(response.data);
        } catch (err) {
            console.error("Cart error:", err);
            setError("Unable to load your shopping cart.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchCart();
    }, []);

    const updateQuantity = async (productId, quantity) => {
        if (quantity < 1) return;

        try {
            await api.put("/cart/items", {
                productId,
                quantity
            });

            fetchCart();

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to update quantity."
            );
        }
    };

    const removeItem = async (productId) => {
        try {
            await api.delete(`/cart/items/${productId}`);
            fetchCart();

        } catch (err) {
            console.error(err);
            setError("Unable to remove product.");
        }
    };

    if (loading) {
        return <h2 className="message">Loading cart...</h2>;
    }

    if (error && cart.items.length === 0) {
        return <h2 className="message">{error}</h2>;
    }

    return (
        <div className="cart-container">

            <h1>Shopping Cart</h1>

            {error && <p className="error-message">{error}</p>}

            {cart.items.length === 0 ? (

                <div className="empty-cart">
                    <h2>Your cart is empty</h2>

                    <Link to="/products" className="shop-btn">
                        Continue Shopping
                    </Link>
                </div>

            ) : (

                <div className="cart-layout">

                    <div className="cart-items">

                        {cart.items.map((item) => (

                            <div
                                className="cart-item"
                                key={item.productId}
                            >

                                <div className="cart-item-info">
                                    <h3>{item.productName}</h3>

                                    <p>
                                        ₹{Number(item.unitPrice).toFixed(2)}
                                    </p>

                                    <p>
                                        Subtotal: ₹
                                        {Number(item.lineTotal).toFixed(2)}
                                    </p>
                                </div>

                                <div className="cart-actions">

                                    <button
                                        onClick={() =>
                                            updateQuantity(
                                                item.productId,
                                                item.quantity - 1
                                            )
                                        }
                                        disabled={item.quantity <= 1}
                                    >
                                        -
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        onClick={() =>
                                            updateQuantity(
                                                item.productId,
                                                item.quantity + 1
                                            )
                                        }
                                    >
                                        +
                                    </button>

                                    <button
                                        className="remove-btn"
                                        onClick={() =>
                                            removeItem(item.productId)
                                        }
                                    >
                                        Remove
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                    <div className="cart-summary">

                        <h2>Order Summary</h2>

                        <p>
                            Total:
                            <strong>
                                ₹{Number(cart.total).toFixed(2)}
                            </strong>
                        </p>

                        <button
                            className="checkout-btn"
                            onClick={() => navigate("/checkout")}
                        >
                            Proceed to Checkout
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Cart;
