
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and filter states
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [minRating, setMinRating] = useState("all");
    const [sortBy, setSortBy] = useState("default");

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get("/products");

                console.log("API response:", response.data);

                if (Array.isArray(response.data)) {
                    setProducts(response.data);
                } else {
                    setProducts([]);
                }

            } catch (err) {
                console.error("FULL ERROR:", err);
                console.error("ERROR MESSAGE:", err.message);
                console.error("STATUS:", err.response?.status);
                console.error("SERVER RESPONSE:", err.response?.data);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load products"
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Get unique categories from products
    const categories = useMemo(() => {
        return [
            ...new Set(
                products
                    .map((product) => product.category?.name)
                    .filter(Boolean)
            )
        ];
    }, [products]);

    // Apply search, filters and sorting
    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Search by product name
        if (search.trim()) {
            result = result.filter((product) =>
                product.name
                    ?.toLowerCase()
                    .includes(search.trim().toLowerCase())
            );
        }

        // Category filter
        if (category !== "all") {
            result = result.filter(
                (product) => product.category?.name === category
            );
        }

        // Minimum price
        if (minPrice !== "") {
            result = result.filter(
                (product) => Number(product.price) >= Number(minPrice)
            );
        }

        // Maximum price
        if (maxPrice !== "") {
            result = result.filter(
                (product) => Number(product.price) <= Number(maxPrice)
            );
        }

        // Minimum rating
        if (minRating !== "all") {
            result = result.filter(
                (product) =>
                    Number(product.averageRating || 0) >= Number(minRating)
            );
        }

        // Sorting
        switch (sortBy) {
            case "price-low":
                result.sort(
                    (a, b) => Number(a.price) - Number(b.price)
                );
                break;

            case "price-high":
                result.sort(
                    (a, b) => Number(b.price) - Number(a.price)
                );
                break;

            case "name":
                result.sort((a, b) =>
                    (a.name || "").localeCompare(b.name || "")
                );
                break;

            case "newest":
                result.sort(
                    (a, b) =>
                        new Date(b.createdAt || 0) -
                        new Date(a.createdAt || 0)
                );
                break;

            default:
                break;
        }

        return result;
    }, [
        products,
        search,
        category,
        minPrice,
        maxPrice,
        minRating,
        sortBy
    ]);

    // Reset all filters
    const resetFilters = () => {
        setSearch("");
        setCategory("all");
        setMinPrice("");
        setMaxPrice("");
        setMinRating("all");
        setSortBy("default");
    };

    if (loading) {
        return <h2 className="message">Loading products...</h2>;
    }

    if (error) {
        return <h2 className="message">{error}</h2>;
    }

    return (
        <div className="products-container">

            <h1>Our Products</h1>

            {/* Search */}
            <div className="product-filters">

                <div className="filter-group">
                    <label>Search Products</label>

                    <input
                        type="text"
                        placeholder="Search by product name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Category */}
                <div className="filter-group">
                    <label>Category</label>

                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="all">All Categories</option>

                        {categories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Price */}
                <div className="filter-group">
                    <label>Minimum Price (₹)</label>

                    <input
                        type="number"
                        min="0"
                        placeholder="Minimum price"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <label>Maximum Price (₹)</label>

                    <input
                        type="number"
                        min="0"
                        placeholder="Maximum price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                    />
                </div>

                {/* Rating */}
                <div className="filter-group">
                    <label>Minimum Rating</label>

                    <select
                        value={minRating}
                        onChange={(e) => setMinRating(e.target.value)}
                    >
                        <option value="all">All Ratings</option>
                        <option value="4">4 Stars & Above</option>
                        <option value="3">3 Stars & Above</option>
                        <option value="2">2 Stars & Above</option>
                        <option value="1">1 Star & Above</option>
                    </select>
                </div>

                {/* Sorting */}
                <div className="filter-group">
                    <label>Sort By</label>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="default">Default</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="name">Name: A to Z</option>
                        <option value="newest">Newest First</option>
                    </select>
                </div>

                <button
                    type="button"
                    className="reset-filter-btn"
                    onClick={resetFilters}
                >
                    Reset Filters
                </button>

            </div>

            <p className="product-count">
                Showing {filteredProducts.length} of {products.length} product(s)
            </p>

            {/* Product Grid */}
            <div className="product-grid">

                {filteredProducts.length === 0 ? (
                    <p className="message">
                        No products found. Try changing your filters.
                    </p>
                ) : (
                    filteredProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))
                )}

            </div>

        </div>
    );
}

export default Products;
