
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Checkout() {
    const navigate = useNavigate();

    const [cart, setCart] = useState({ items: [], total: 0 });
    const [shippingAddress, setShippingAddress] = useState("");
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [error, setError] = useState("");
    const [order, setOrder] = useState(null);

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        const fetchCheckoutData = async () => {
            try {
                // Load cart
                try {
                    const cartResponse = await api.get("/cart");
                    setCart(cartResponse.data);
                } catch (err) {
                    console.error("Checkout cart error:", err);
                    setError(
                        err.response?.data?.message ||
                        "Unable to load your cart."
                    );
                }

                // Load saved profile address
                try {
                    const profileResponse = await api.get("/profile");

                    setShippingAddress(
                        profileResponse.data.shippingAddress || ""
                    );
                } catch (err) {
                    console.error("Profile address error:", err);
                    // Customer can enter the address manually.
                }

            } finally {
                setLoading(false);
            }
        };

        fetchCheckoutData();
    }, [navigate]);

    const placeOrder = async (event) => {
        event.preventDefault();
        setError("");

        if (!shippingAddress.trim()) {
            setError("Please enter your shipping address.");
            return;
        }

        if (!cart.items || cart.items.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        try {
            setPlacingOrder(true);

            const response = await api.post("/orders", {
                shippingAddress: shippingAddress.trim(),
                paymentMethod: "COD"
            });

            setOrder(response.data);

        } catch (err) {
            console.error("Place order error:", err);
            console.error("Server response:", err.response?.data);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to place your order. Please try again."
            );

        } finally {
            setPlacingOrder(false);
        }
    };

    if (loading) {
        return <h2 className="message">Loading checkout...</h2>;
    }

    if (order) {
        return (
            <div className="checkout-container">
                <div className="order-success">
                    <h1>Order placed successfully!</h1>
                    <p>Thank you for shopping with KajalStore.</p>

                    <p>
                        Order Number:{" "}
                        <strong>
                            {order.orderNumber || order.id || "Created"}
                        </strong>
                    </p>

                    <p>Status: {order.status || "PENDING"}</p>

                    <p>
                        Total: ₹
                        {Number(
                            order.totalAmount ?? cart.total
                        ).toFixed(2)}
                    </p>

                    <p>Payment: Cash on Delivery</p>

                    <button onClick={() => navigate("/products")}>
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-container">
            <h1>Checkout</h1>

            {error && <p className="error-message">{error}</p>}

            {cart.items.length === 0 ? (
                <div className="empty-cart">
                    <h2>Your cart is empty</h2>

                    <button onClick={() => navigate("/products")}>
                        Shop Now
                    </button>
                </div>
            ) : (
                <div className="checkout-layout">

                    <form
                        className="checkout-form"
                        onSubmit={placeOrder}
                    >
                        <h2>Shipping Details</h2>

                        <label htmlFor="shippingAddress">
                            Delivery Address
                        </label>

                        <textarea
                            id="shippingAddress"
                            rows="5"
                            value={shippingAddress}
                            onChange={(event) =>
                                setShippingAddress(event.target.value)
                            }
                            placeholder="Enter your full delivery address"
                            required
                        />

                        <p>
                            <small>
                                Your saved profile address is filled
                                automatically. You can edit it before
                                placing your order.
                            </small>
                        </p>

                        <h2>Payment Method</h2>
                        <p>Cash on Delivery (COD)</p>

                        <button
                            type="submit"
                            className="checkout-btn"
                            disabled={placingOrder}
                        >
                            {placingOrder
                                ? "Placing Order..."
                                : "Place Order"}
                        </button>
                    </form>

                    <div className="checkout-summary">
                        <h2>Order Summary</h2>

                        {cart.items.map((item) => (
                            <div
                                className="checkout-item"
                                key={item.productId}
                            >
                                <span>
                                    {item.productName} × {item.quantity}
                                </span>

                                <strong>
                                    ₹{Number(item.lineTotal).toFixed(2)}
                                </strong>
                            </div>
                        ))}

                        <hr />

                        <h3>
                            Total: ₹{Number(cart.total).toFixed(2)}
                        </h3>
                    </div>

                </div>
            )}
        </div>
    );
}

export default Checkout;
