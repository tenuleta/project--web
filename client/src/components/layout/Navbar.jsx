import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaTractor, FaBars, FaTimes, FaUser, FaSignOutAlt, FaBell, FaTachometerAlt, FaBoxOpen, FaTools, FaClipboardList, FaCalendarAlt, FaPlus } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="nav-container">
                <Link to="/" className="nav-brand">
                    <FaTractor className="brand-icon" />
                    <span>AgriLink</span>
                </Link>

                <div className={`nav-menu ${menuOpen ? 'active' : ''}`}>
                    <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                        Home
                    </Link>
                    <Link to="/equipment" className={`nav-link ${isActive('/equipment') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                        Equipment
                    </Link>
                    <Link to="/resources" className={`nav-link ${isActive('/resources') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                        Resources
                    </Link>

                    {user && (
                        <>
                            <Link to="/bookings" className={`nav-link ${isActive('/bookings') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                                <FaCalendarAlt /> Bookings
                            </Link>
                            <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                                <FaClipboardList /> Orders
                            </Link>
                            <div className="nav-dropdown">
                                <button className="nav-link dropdown-toggle">
                                    <FaPlus /> Sell <span className="dropdown-arrow">▾</span>
                                </button>
                                <div className="dropdown-menu">
                                    <Link to="/equipment/new" onClick={() => setMenuOpen(false)}>
                                        <FaTools /> List Equipment
                                    </Link>
                                    <Link to="/resources/new" onClick={() => setMenuOpen(false)}>
                                        <FaBoxOpen /> List Resource
                                    </Link>
                                </div>
                            </div>
                        </>
                    )}

                    {user?.role === 'admin' && (
                        <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                            <FaTachometerAlt /> Admin
                        </Link>
                    )}
                </div>

                <div className="nav-actions">
                    {user ? (
                        <div className="user-menu">
                            <Link to="/profile" className="nav-link user-btn">
                                <FaUser /> {user.full_name?.split(' ')[0]}
                            </Link>
                            <button onClick={handleLogout} className="btn-logout">
                                <FaSignOutAlt />
                            </button>
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="btn btn-outline">Login</Link>
                            <Link to="/register" className="btn btn-primary">Register</Link>
                        </div>
                    )}
                    <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
