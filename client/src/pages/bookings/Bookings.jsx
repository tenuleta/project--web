import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [ownerBookings, setOwnerBookings] = useState([]);
    const [activeTab, setActiveTab] = useState('my');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const [myRes, ownerRes] = await Promise.all([
                api.get('/bookings/my'),
                api.get('/bookings/owner')
            ]);
            setBookings(myRes.data);
            setOwnerBookings(ownerRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.patch(`/bookings/${id}/status`, { status });
            toast.success(`Booking ${status}`);
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
    };

    const getStatusBadge = (status) => {
        const colors = { pending: 'warning', confirmed: 'info', active: 'success', completed: 'primary', cancelled: 'danger' };
        return <span className={`badge badge-${colors[status]}`}>{status}</span>;
    };

    if (loading) return <div className="loading">Loading bookings...</div>;

    return (
        <div className="page-container">
            <h1>My Bookings</h1>
            <div className="tabs">
                <button className={`tab ${activeTab === 'my' ? 'active' : ''}`} onClick={() => setActiveTab('my')}>My Bookings</button>
                <button className={`tab ${activeTab === 'owner' ? 'active' : ''}`} onClick={() => setActiveTab('owner')}>Received Requests</button>
            </div>

            {activeTab === 'my' ? (
                <div className="table-container">
                    {bookings.length === 0 ? (
                        <p className="no-results">No bookings yet.</p>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Equipment</th>
                                    <th>Dates</th>
                                    <th>Total Price</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map((b) => (
                                    <tr key={b.id}>
                                        <td>{b.equipment_title}</td>
                                        <td>{b.start_date} to {b.end_date}</td>
                                        <td>${b.total_price}</td>
                                        <td>{getStatusBadge(b.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            ) : (
                <div className="table-container">
                    {ownerBookings.length === 0 ? (
                        <p className="no-results">No booking requests received.</p>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Equipment</th>
                                    <th>Renter</th>
                                    <th>Dates</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ownerBookings.map((b) => (
                                    <tr key={b.id}>
                                        <td>{b.equipment_title}</td>
                                        <td>{b.renter_name}</td>
                                        <td>{b.start_date} to {b.end_date}</td>
                                        <td>${b.total_price}</td>
                                        <td>{getStatusBadge(b.status)}</td>
                                        <td>
                                            {b.status === 'pending' && (
                                                <>
                                                    <button className="btn btn-sm btn-success" onClick={() => updateStatus(b.id, 'confirmed')}>Confirm</button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => updateStatus(b.id, 'cancelled')}>Cancel</button>
                                                </>
                                            )}
                                            {b.status === 'confirmed' && (
                                                <button className="btn btn-sm btn-primary" onClick={() => updateStatus(b.id, 'active')}>Mark Active</button>
                                            )}
                                            {b.status === 'active' && (
                                                <button className="btn btn-sm btn-success" onClick={() => updateStatus(b.id, 'completed')}>Complete</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
};

export default Bookings;
