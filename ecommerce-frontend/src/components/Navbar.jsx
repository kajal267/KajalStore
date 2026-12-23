
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Navbar() {
    const navigate = useNavigate();

    const [token, setToken] = useState(
        localStorage.getItem("token")
    );

    const [isAdmin, setIsAdmin] = useState(false);
    const [wishlistCount, setWishlistCount] = useState(0);

    useEffect(() => {
        const updateToken = () => {
            const currentToken = localStorage.getItem("token");

            setToken(currentToken);
            setIsAdmin(false);
            setWishlistCount(0);

            if (currentToken) {
                // Check admin access
                api.get("/admin/dashboard")
                    .then(() => setIsAdmin(true))
                    .catch(() => setIsAdmin(false));

                // Load Wishlist count
                api.get("/wishlist")
                    .then((response) => {
                        setWishlistCount(
                            Array.isArray(response.data)
                                ? response.data.length
                                : 0
                        );
                    })
                    .catch((error) => {
                        console.error(
                            "Unable to load Wishlist count:",
                            error
                        );
                        setWishlistCount(0);
                    });
            }
        };

        updateToken();

        window.addEventListener("storage", updateToken);
        window.addEventListener("authChange", updateToken);

        return () => {
            window.removeEventListener("storage", updateToken);
            window.removeEventListener("authChange", updateToken);
        };
    }, []);

    // Refresh count when Wishlist changes
    useEffect(() => {
        const refreshWishlistCount = () => {
            if (!localStorage.getItem("token")) {
                setWishlistCount(0);
                return;
            }

            api.get("/wishlist")
                .then((response) => {
                    setWishlistCount(
                        Array.isArray(response.data)
                            ? response.data.length
                            : 0
                    );
                })
                .catch((error) => {
                    console.error(
                        "Unable to refresh Wishlist count:",
                        error
                    );
                });
        };

        window.addEventListener(
            "wishlistChange",
            refreshWishlistCount
        );

        return () => {
            window.removeEventListener(
                "wishlistChange",
                refreshWishlistCount
            );
        };
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setIsAdmin(false);
        setWishlistCount(0);

        window.dispatchEvent(new Event("authChange"));
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">
                KajalStore
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/products">Products</Link>
                <Link to="/cart">Cart</Link>

                {token ? (
                    <>
                        <Link to="/my-orders">My Orders</Link>

                        <Link to="/profile">My Profile</Link>

                        <Link to="/wishlist">
                            ❤️ Wishlist ({wishlistCount})
                        </Link>

                        {isAdmin && (
                            <Link to="/admin">
                                Admin Dashboard
                            </Link>
                        )}

                        <button onClick={logout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
