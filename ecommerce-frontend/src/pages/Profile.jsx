
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        shippingAddress: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        loadProfile();
    }, [navigate]);

    const loadProfile = async () => {
        try {
            const response = await api.get("/profile");
            setProfile(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                window.dispatchEvent(new Event("authChange"));
                navigate("/login");
            } else {
                setError("Unable to load profile.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.put("/profile", {
                fullName: profile.fullName,
                phoneNumber: profile.phoneNumber,
                shippingAddress: profile.shippingAddress
            });

            setProfile(response.data);
            setMessage("Profile updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <h2>Loading profile...</h2>;
    }

    return (
        <div className="profile-container">

            <h1>My Profile</h1>
            <p>Manage your personal information and address.</p>

            {message && (
                <p className="success-message">{message}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="profile-card">

                <form onSubmit={handleSubmit}>

                    <label>Full Name</label>
                    <input
                        type="text"
                        name="fullName"
                        value={profile.fullName}
                        onChange={handleChange}
                        maxLength="100"
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        value={profile.email}
                        disabled
                    />

                    <label>Phone Number</label>
                    <input
                        type="tel"
                        name="phoneNumber"
                        value={profile.phoneNumber || ""}
                        onChange={handleChange}
                        maxLength="20"
                        placeholder="Enter phone number"
                    />

                    <label>Shipping Address</label>
                    <textarea
                        name="shippingAddress"
                        value={profile.shippingAddress || ""}
                        onChange={handleChange}
                        rows="4"
                        maxLength="1000"
                        placeholder="Enter your complete shipping address"
                    />

                    <button type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save Profile"}
                    </button>

                </form>
            </div>

            <button
                type="button"
                className="profile-orders-btn"
                onClick={() => navigate("/my-orders")}
            >
                View My Orders
            </button>

        </div>
    );
}

export default Profile;
