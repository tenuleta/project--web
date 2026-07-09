import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaUser, FaPhone } from 'react-icons/fa';

const ResourceDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [resource, setResource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [order, setOrder] = useState({ quantity: 1, shipping_address: '' });

    useEffect(() => {
        fetchResource();
    }, [id]);

    const fetchResource = async () => {
        try {
            const { data } = await api.get(`/resources/${id}`);
            setResource(data);
        } catch (err) {
            toast.error('Resource not found');
            navigate('/resources');
        } finally {
            setLoading(false);
        }
    };

    const handleOrder = async (e) => {
        e.preventDefault();
        if (!user) return toast.error('Please login to order');
        try {
            await api.post('/orders', {
                resource_id: parseInt(id),
                quantity: order.quantity,
                shipping_address: order.shipping_address
            });
            toast.success('Order placed successfully!');
            navigate('/orders');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Order failed');
        }
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (!resource) return <div className="not-found">Resource not found</div>;

    const images = resource.images ? JSON.parse(resource.images) : [];

    return (
        <div className="page-container">
            <div className="detail-layout">
                <div className="detail-gallery">
                    {images.length > 0 ? (
                        <img src={`http://localhost:5000${images[0]}`} alt={resource.title} className="detail-main-image" />
                    ) : (
                        <div className="placeholder-image large">No Image Available</div>
                    )}
                </div>

                <div className="detail-info">
                    <h1>{resource.title}</h1>
                    <p className="detail-category">{resource.category_name}</p>
                    <p className="detail-price">${resource.price} / {resource.unit}</p>
                    <p className="detail-description">{resource.description}</p>

                    <div className="detail-meta">
                        <div className="meta-item">
                            <FaMapMarkerAlt /> <span>{resource.location || 'Location not specified'}</span>
                        </div>
                        <div className="meta-item">
                            <FaUser /> <span>{resource.seller_name}</span>
                        </div>
                        {resource.seller_phone && (
                            <div className="meta-item">
                                <FaPhone /> <span>{resource.seller_phone}</span>
                            </div>
                        )}
                        <div className="meta-item">
                            <span className="stock-badge">In Stock: {resource.quantity} {resource.unit}</span>
                        </div>
                    </div>

                    {user && user.id !== resource.seller_id && (
                        <form className="order-form" onSubmit={handleOrder}>
                            <h3>Place Order</h3>
                            <div className="form-group">
                                <label>Quantity ({resource.unit})</label>
                                <input type="number" min="1" max={resource.quantity} value={order.quantity} onChange={(e) => setOrder({ ...order, quantity: parseInt(e.target.value) })} required />
                            </div>
                            <div className="form-group">
                                <label>Shipping Address</label>
                                <textarea value={order.shipping_address} onChange={(e) => setOrder({ ...order, shipping_address: e.target.value })} required placeholder="Enter delivery address" rows="3" />
                            </div>
                            <p className="order-total">Total: ${(resource.price * order.quantity).toFixed(2)}</p>
                            <button type="submit" className="btn btn-primary btn-full">Place Order</button>
                        </form>
                    )}

                    {resource.reviews && resource.reviews.length > 0 && (
                        <div className="reviews-section">
                            <h3>Reviews ({resource.reviews.length})</h3>
                            {resource.reviews.map((review) => (
                                <div key={review.id} className="review-card">
                                    <div className="review-header">
                                        <strong>{review.reviewer_name}</strong>
                                        <div className="review-stars">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <p>{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResourceDetail;
