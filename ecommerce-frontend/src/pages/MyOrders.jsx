
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const trackingSteps = [
    { status: "PENDING", label: "Order Placed" },
    { status: "CONFIRMED", label: "Order Confirmed" },
    { status: "SHIPPED", label: "Shipped" },
    { status: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { status: "DELIVERED", label: "Delivered" }
];

function OrderTracking({ status }) {
    const currentIndex = trackingSteps.findIndex(
        step => step.status === status
    );

    if (status === "CANCELLED") {
        return (
            <div className="tracking-cancelled">
                <strong>Order Cancelled</strong>
                <p>This order has been cancelled.</p>
            </div>
        );
    }

    return (
        <div className="tracking-section">
            <h3>Order Tracking</h3>

            <div className="tracking-timeline">
                {trackingSteps.map((step, index) => {
                    const completed = index <= currentIndex;

                    return (
                        <div
                            className={`tracking-step ${
                                completed ? "completed" : ""
                            }`}
                            key={step.status}
                        >
                            <div className="tracking-indicator">
                                {completed ? "✓" : index + 1}
                            </div>

                            <span>{step.label}</span>

                            {index < trackingSteps.length - 1 && (
                                <div className="tracking-line"></div>
                            )}
                        </div>
                    );
                })}
            </div>

            <p className="tracking-current">
                Current Status: <strong>{status}</strong>
            </p>
        </div>
    );
}

function MyOrders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        const fetchOrders = async () => {
            try {
                const response = await api.get("/orders/my-orders");
                setOrders(response.data);
            } catch (err) {
                console.error("My orders error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your orders."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    if (loading) {
        return <h2 className="message">Loading your orders...</h2>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    return (
        <div className="my-orders-container">
            <h1>My Orders</h1>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <h2>You haven't placed any orders yet.</h2>
                    <button onClick={() => navigate("/products")}>
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map(order => (
                        <div className="order-card" key={order.id}>
                            <div className="order-header">
                                <h2>Order #{order.id}</h2>
                                <span className="order-status">
                                    {order.status}
                                </span>
                            </div>

                            <p>
                                <strong>Order Date:</strong>{" "}
                                {new Date(order.createdAt).toLocaleString()}
                            </p>

                            <p>
                                <strong>Payment:</strong>{" "}
                                {order.paymentMethod} ({order.paymentStatus})
                            </p>

                            <p>
                                <strong>Shipping Address:</strong>{" "}
                                {order.shippingAddress}
                            </p>

                            <OrderTracking status={order.status} />

                            <h3>Order Items</h3>

                            {order.items.map(item => (
                                <div
                                    className="my-order-item"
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

                            <div className="order-total">
                                Total: ₹
                                {Number(order.totalAmount).toFixed(2)}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyOrders;
