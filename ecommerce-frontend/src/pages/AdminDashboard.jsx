
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            if (!localStorage.getItem("token")) {
                navigate("/login");
                return;
            }

            try {
                const response = await api.get("/admin/dashboard");
                setDashboard(response.data);
            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    window.dispatchEvent(new Event("authChange"));
                    navigate("/login");
                } else if (err.response?.status === 403) {
                    setError("Access denied. Admin permission required.");
                } else {
                    setError("Unable to load admin dashboard.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [navigate]);

    if (loading) {
        return <h2>Loading Admin Dashboard...</h2>;
    }

    if (error) {
        return (
            <div className="admin-container">
                <h2>{error}</h2>
                <button onClick={() => navigate("/")}>
                    Go Home
                </button>
            </div>
        );
    }

    if (!dashboard) return null;

    const cards = [
        { title: "Total Users", value: dashboard.totalUsers },
        { title: "Total Products", value: dashboard.totalProducts },
        { title: "Total Orders", value: dashboard.totalOrders },
        {
            title: "Total Order Value",
            value: `₹${Number(dashboard.totalOrderValue).toLocaleString("en-IN")}`
        }
    ];

    return (
        <div className="admin-container">
            <h1>Admin Dashboard</h1>

            <p>Welcome to KajalStore Administration</p>

            {/* Manage Orders Button */}
            <button
                className="manage-orders-btn"
                onClick={() => navigate("/admin/orders")}
            >
                Manage All Orders
            </button>
            <button
                className="manage-orders-btn"
                onClick={() => navigate("/admin/products")}
            >
                Manage Products
            </button>
            <button
                className="manage-orders-btn"
                onClick={() => navigate("/admin/categories")}
            >
                Manage Categories
            </button>

            <div className="admin-cards">
                {cards.map((card) => (
                    <div className="admin-card" key={card.title}>
                        <h3>{card.title}</h3>
                        <h2>{card.value}</h2>
                    </div>
                ))}
            </div>

            <h2>Recent Orders</h2>

            {dashboard.recentOrders.length === 0 ? (
                <p>No orders available.</p>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Payment</th>
                            <th>Date</th>
                        </tr>
                        </thead>

                        <tbody>
                        {dashboard.recentOrders.map((order) => (
                            <tr key={order.id}>
                                <td>#{order.id}</td>
                                <td>{order.customerName}</td>
                                <td>{order.customerEmail}</td>
                                <td>
                                    ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                </td>
                                <td>{order.status}</td>
                                <td>{order.paymentMethod}</td>
                                <td>
                                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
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

export default AdminDashboard;
