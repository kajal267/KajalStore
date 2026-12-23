
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Review states
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [reviewCount, setReviewCount] = useState(0);
    const [userId, setUserId] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [editingReviewId, setEditingReviewId] = useState(null);
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [reviewMessage, setReviewMessage] = useState("");

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await api.get(`/products/${id}`);
                setProduct(response.data);
            } catch (err) {
                console.error(err);
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Load reviews and rating summary
    const fetchReviews = async () => {
        try {
            const [reviewsResponse, ratingResponse] = await Promise.all([
                api.get(`/reviews/product/${id}`),
                api.get(`/reviews/product/${id}/average`)
            ]);

            setReviews(reviewsResponse.data);
            setAverageRating(ratingResponse.data.averageRating || 0);
            setReviewCount(ratingResponse.data.reviewCount || 0);
        } catch (err) {
            console.error("Review loading error:", err);
            setReviewError("Unable to load product reviews.");
        }
    };

    // Get logged-in user's profile ID
    useEffect(() => {
        fetchReviews();

        const fetchProfile = async () => {
            if (!localStorage.getItem("token")) {
                setUserId(null);
                return;
            }

            try {
                const response = await api.get("/profile");
                setUserId(response.data.id);
            } catch (err) {
                console.error("Profile loading error:", err);
            }
        };

        fetchProfile();
    }, [id]);

    const addToCart = async () => {
        setMessage("");
        setError("");

        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        try {
            await api.post("/cart/items", {
                productId: product.id,
                quantity: quantity
            });

            setMessage("Product successfully added to cart!");

        } catch (err) {
            console.error("Add to cart error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to add product to cart."
            );
        }
    };

    // Submit a new review or update an existing review
    const submitReview = async (e) => {
        e.preventDefault();

        setReviewError("");
        setReviewMessage("");

        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        if (!comment.trim()) {
            setReviewError("Please enter your review comment.");
            return;
        }

        setReviewLoading(true);

        try {
            const reviewData = {
                rating: Number(rating),
                comment: comment.trim()
            };

            if (editingReviewId) {
                await api.put(
                    `/reviews/${editingReviewId}`,
                    reviewData
                );

                setReviewMessage("Review updated successfully!");
            } else {
                await api.post(
                    `/reviews/product/${id}`,
                    reviewData
                );

                setReviewMessage("Review submitted successfully!");
            }

            setComment("");
            setRating(5);
            setEditingReviewId(null);

            await fetchReviews();

        } catch (err) {
            console.error("Review submission error:", err);

            setReviewError(
                err.response?.data?.message ||
                "Unable to submit review."
            );
        } finally {
            setReviewLoading(false);
        }
    };

    // Edit own review
    const editReview = (review) => {
        setEditingReviewId(review.id);
        setRating(review.rating);
        setComment(review.comment);
        setReviewError("");
        setReviewMessage("");

        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: "smooth"
        });
    };

    // Cancel editing
    const cancelEdit = () => {
        setEditingReviewId(null);
        setRating(5);
        setComment("");
        setReviewError("");
        setReviewMessage("");
    };

    // Delete own review
    const deleteReview = async (reviewId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmed) return;

        setReviewError("");
        setReviewMessage("");

        try {
            await api.delete(`/reviews/${reviewId}`);

            setReviewMessage("Review deleted successfully!");

            if (editingReviewId === reviewId) {
                cancelEdit();
            }

            await fetchReviews();

        } catch (err) {
            console.error("Delete review error:", err);

            setReviewError(
                err.response?.data?.message ||
                "Unable to delete review."
            );
        }
    };

    const renderStars = (value) => {
        return (
            <span className="review-stars">
                {"★".repeat(Math.round(value))}
                {"☆".repeat(5 - Math.round(value))}
            </span>
        );
    };

    if (loading) {
        return <h2 className="message">Loading product...</h2>;
    }

    if (error && !product) {
        return <h2 className="message">{error}</h2>;
    }

    if (!product) {
        return <h2 className="message">Product not found.</h2>;
    }

    return (
        <>
            <div className="product-details">

                <div className="details-image">
                    <img
                        src={
                            product.imageUrl ||
                            "https://placehold.co/500x400?text=Product"
                        }
                        alt={product.name}
                    />
                </div>

                <div className="details-info">

                    <h1>{product.name}</h1>

                    <h2 className="price">
                        ₹{Number(product.price).toFixed(2)}
                    </h2>

                    <p>{product.description}</p>

                    <p>
                        Category: {product.category?.name || "General"}
                    </p>

                    <p>
                        Available stock: {product.stockQuantity}
                    </p>

                    <label>Quantity:</label>

                    <input
                        type="number"
                        min="1"
                        max={product.stockQuantity}
                        value={quantity}
                        onChange={(e) => {
                            const value = Number(e.target.value);
                            setQuantity(value);
                        }}
                    />

                    <button
                        className="add-cart-btn"
                        onClick={addToCart}
                        disabled={
                            product.stockQuantity < 1 ||
                            quantity < 1 ||
                            quantity > product.stockQuantity
                        }
                    >
                        Add to Cart
                    </button>

                    {message && (
                        <p className="success-message">{message}</p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                </div>
            </div>

            {/* Product Reviews Section */}
            <section className="reviews-section">

                <h2>Customer Reviews & Ratings</h2>

                <div className="rating-summary">
                    <h1>{Number(averageRating).toFixed(1)} / 5</h1>

                    <div>{renderStars(averageRating)}</div>

                    <p>
                        Based on {reviewCount} review(s)
                    </p>
                </div>

                {reviewError && (
                    <p className="error-message">{reviewError}</p>
                )}

                {reviewMessage && (
                    <p className="success-message">{reviewMessage}</p>
                )}

                <div className="reviews-list">

                    <h3>Customer Feedback</h3>

                    {reviews.length === 0 ? (
                        <p>No reviews yet. Be the first to review this product!</p>
                    ) : (
                        reviews.map((review) => (
                            <div className="review-card" key={review.id}>

                                <div className="review-header">
                                    <strong>{review.customerName}</strong>

                                    <span>
                                        {renderStars(review.rating)}
                                    </span>
                                </div>

                                <p>{review.comment}</p>

                                <small>
                                    {review.createdAt
                                        ? new Date(review.createdAt).toLocaleDateString()
                                        : ""}
                                </small>

                                {userId !== null &&
                                    Number(userId) === Number(review.userId) && (
                                        <div className="review-actions">

                                            <button
                                                type="button"
                                                onClick={() => editReview(review)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteReview(review.id)}
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    )}

                            </div>
                        ))
                    )}

                </div>

                {/* Review Form */}
                <div className="review-form-container">

                    <h3>
                        {editingReviewId
                            ? "Edit Your Review"
                            : "Write a Review"}
                    </h3>

                    {!localStorage.getItem("token") ? (
                        <p>
                            Please{" "}
                            <button
                                type="button"
                                className="review-login-btn"
                                onClick={() => navigate("/login")}
                            >
                                Login
                            </button>{" "}
                            to write a review.
                        </p>
                    ) : reviews.some(
                        (review) =>
                            Number(review.userId) === Number(userId)
                    ) && !editingReviewId ? (
                        <p>You have already reviewed this product.</p>
                    ) : (
                        <form onSubmit={submitReview}>

                            <label>Rating:</label>

                            <select
                                value={rating}
                                onChange={(e) => setRating(Number(e.target.value))}
                            >
                                <option value={5}>5 - Excellent</option>
                                <option value={4}>4 - Very Good</option>
                                <option value={3}>3 - Good</option>
                                <option value={2}>2 - Fair</option>
                                <option value={1}>1 - Poor</option>
                            </select>

                            <label>Your Comment:</label>

                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Share your experience with this product..."
                                rows="4"
                                maxLength="1000"
                                required
                            />

                            <button
                                type="submit"
                                disabled={reviewLoading}
                            >
                                {reviewLoading
                                    ? "Please wait..."
                                    : editingReviewId
                                        ? "Update Review"
                                        : "Submit Review"}
                            </button>

                            {editingReviewId && (
                                <button
                                    type="button"
                                    className="cancel-review-btn"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>
                            )}

                        </form>
                    )}

                </div>

            </section>
        </>
    );
}

export default ProductDetails;
