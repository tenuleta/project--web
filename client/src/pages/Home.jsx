import { Link } from 'react-router-dom';
import { FaTractor, FaSeedling, FaHandshake, FaShieldAlt } from 'react-icons/fa';

const Home = () => {
    return (
        <div className="home-page">
            <section className="hero">
                <div className="hero-content">
                    <h1>Smart Agricultural Exchange Platform</h1>
                    <p>Connect with farmers, rent equipment, buy resources, and grow your agricultural business with AgriLink.</p>
                    <div className="hero-buttons">
                        <Link to="/equipment" className="btn btn-primary btn-lg">Browse Equipment</Link>
                        <Link to="/resources" className="btn btn-outline btn-lg">Shop Resources</Link>
                    </div>
                </div>
            </section>

            <section className="features">
                <div className="container">
                    <h2>Why Choose AgriLink?</h2>
                    <div className="features-grid">
                        <div className="feature-card">
                            <FaTractor className="feature-icon" />
                            <h3>Equipment Rental</h3>
                            <p>Rent tractors, harvesters, and other farming equipment at affordable daily rates.</p>
                        </div>
                        <div className="feature-card">
                            <FaSeedling className="feature-icon" />
                            <h3>Agricultural Resources</h3>
                            <p>Buy seeds, fertilizers, pesticides, and other farming supplies from verified sellers.</p>
                        </div>
                        <div className="feature-card">
                            <FaHandshake className="feature-icon" />
                            <h3>Direct Connection</h3>
                            <p>Connect directly with equipment owners and resource sellers in your area.</p>
                        </div>
                        <div className="feature-card">
                            <FaShieldAlt className="feature-icon" />
                            <h3>Secure Platform</h3>
                            <p>Safe transactions with verified users, reviews, and booking management.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="container">
                    <h2>Ready to Get Started?</h2>
                    <p>Join thousands of farmers and agricultural professionals on AgriLink.</p>
                    <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
