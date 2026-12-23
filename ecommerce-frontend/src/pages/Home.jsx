
import { Link } from "react-router-dom";

function Home() {
    return (
        <div className="hero">
            <div className="hero-content">
                <h1>Welcome to KajalStore</h1>

                <p>
                    Discover amazing products at great prices.
                    Shop your favourites today!
                </p>

                <Link to="/products" className="shop-btn">
                    Shop Now
                </Link>
            </div>
        </div>
    );
}

export default Home;


