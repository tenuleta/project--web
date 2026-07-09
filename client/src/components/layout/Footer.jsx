import { FaTractor } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-brand">
                    <FaTractor className="brand-icon" />
                    <span>AgriLink</span>
                    <p>Smart Agricultural Resource & Equipment Exchange Platform</p>
                </div>
                <div className="footer-links">
                    <div>
                        <h4>Platform</h4>
                        <Link to="/equipment">Equipment</Link>
                        <Link to="/resources">Resources</Link>
                    </div>
                    <div>
                        <h4>Company</h4>
                        <a href="#">About</a>
                        <a href="#">Contact</a>
                    </div>
                </div>
            </div>
            <div className="footer-bottom">
                <p>&copy; 2024 AgriLink. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
