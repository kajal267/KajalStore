
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const loadOrders = async () => {
        try {
            const response = await api.get("/admin/orders");
            setOrders(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                window.dispatchEvent(new Event("authChange"));
                navigate("/login");
            } else if (err.response?.status === 403) {
                setError("Access denied. Admin privileges required.");
            } else {
                setError("Unable to load orders.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const updateStatus = async (orderId, status) => {
        try {
            await api.patch(`/admin/orders/${orderId}/status`, {
                status
            });

            alert("Order status updated successfully!");
            loadOrders();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Failed to update order status."
            );
        }
    };

    if (loading) return <h2>Loading orders...</h2>;

    return (
        <div className="admin-container">
            <h1>Manage Orders</h1>

            {error && <p className="error-message">{error}</p>}

            {!error && orders.length === 0 && (
                <p>No orders found.</p>
            )}

            {!error && orders.length > 0 && (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Amount</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th>Shipping Address</th>
                            <th>Update Status</th>
                        </tr>
                        </thead>

                        <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>#{order.id}</td>
                                <td>{order.customerName}</td>
                                <td>{order.customerEmail}</td>
                                <td>₹{order.totalAmount}</td>
                                <td>{order.paymentMethod}</td>
                                <td>{order.status}</td>
                                <td>{order.shippingAddress}</td>
                                <td>
                                    <select
                                        value={order.status}
                                        onChange={(e) =>
                                            updateStatus(
                                                order.id,
                                                e.target.value
                                            )
                                        }
                                        disabled={
                                            ["DELIVERED", "CANCELLED"]
                                                .includes(order.status)
                                        }
                                    >
                                        <option value="PENDING">
                                            PENDING
                                        </option>
                                        <option value="CONFIRMED">
                                            CONFIRMED
                                        </option>
                                        <option value="SHIPPED">
                                            SHIPPED
                                        </option>
                                        <option value="OUT_FOR_DELIVERY">
                                            OUT_FOR_DELIVERY
                                        </option>
                                        <option value="DELIVERED">
                                            DELIVERED
                                        </option>
                                        <option value="CANCELLED">
                                            CANCELLED
                                        </option>
                                    </select>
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

export default AdminOrders;
