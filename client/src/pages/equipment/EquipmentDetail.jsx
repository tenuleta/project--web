import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FaMapMarkerAlt, FaUser, FaPhone, FaStar } from 'react-icons/fa';

const EquipmentDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [equipment, setEquipment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState({ start_date: '', end_date: '' });

    useEffect(() => {
        fetchEquipment();
    }, [id]);

    const fetchEquipment = async () => {
        try {
            const { data } = await api.get(`/equipment/${id}`);
            setEquipment(data);
        } catch (err) {
            toast.error('Equipment not found');
            navigate('/equipment');
        } finally {
            setLoading(false);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!user) return toast.error('Please login to book equipment');
        try {
            await api.post('/bookings', {
                equipment_id: parseInt(id),
                start_date: booking.start_date,
                end_date: booking.end_date
            });
            toast.success('Booking request submitted!');
            navigate('/bookings');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        }
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (!equipment) return <div className="not-found">Equipment not found</div>;

    const images = equipment.images ? JSON.parse(equipment.images) : [];

    return (
        <div className="page-container">
            <div className="detail-layout">
                <div className="detail-gallery">
                    {images.length > 0 ? (
                        <img src={`http://localhost:5000${images[0]}`} alt={equipment.title} className="detail-main-image" />
                    ) : (
                        <div className="placeholder-image large">No Image Available</div>
                    )}
                </div>

                <div className="detail-info">
                    <h1>{equipment.title}</h1>
                    <p className="detail-category">{equipment.category_name}</p>
                    <p className="detail-price">${equipment.price_per_day} / day</p>
                    <p className="detail-description">{equipment.description}</p>

                    <div className="detail-meta">
                        <div className="meta-item">
                            <FaMapMarkerAlt /> <span>{equipment.location || 'Location not specified'}</span>
                        </div>
                        <div className="meta-item">
                            <FaUser /> <span>{equipment.owner_name}</span>
                        </div>
                        {equipment.owner_phone && (
                            <div className="meta-item">
                                <FaPhone /> <span>{equipment.owner_phone}</span>
                            </div>
                        )}
                        <div className="meta-item">
                            <span className={`condition-badge ${equipment.condition}`}>{equipment.condition}</span>
                        </div>
                    </div>

                    {user && user.id !== equipment.owner_id && (
                        <form className="booking-form" onSubmit={handleBooking}>
                            <h3>Book This Equipment</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input type="date" value={booking.start_date} onChange={(e) => setBooking({ ...booking, start_date: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input type="date" value={booking.end_date} onChange={(e) => setBooking({ ...booking, end_date: e.target.value })} required min={booking.start_date || new Date().toISOString().split('T')[0]} />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary btn-full">Submit Booking Request</button>
                        </form>
                    )}

                    {equipment.reviews && equipment.reviews.length > 0 && (
                        <div className="reviews-section">
                            <h3>Reviews ({equipment.reviews.length})</h3>
                            {equipment.reviews.map((review) => (
                                <div key={review.id} className="review-card">
                                    <div className="review-header">
                                        <strong>{review.reviewer_name}</strong>
                                        <div className="review-stars">
                                            {[...Array(5)].map((_, i) => (
                                                <FaStar key={i} className={i < review.rating ? 'filled' : ''} />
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

export default EquipmentDetail;
