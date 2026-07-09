import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [sellerOrders, setSellerOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('my');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const [myRes, sellerRes] = await Promise.all([
                api.get('/orders/my'),
                api.get('/orders/seller')
            ]);
            setOrders(myRes.data);
            setSellerOrders(sellerRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.patch(`/orders/${id}/status`, { status });
            toast.success(`Order ${status}`);
            fetchOrders();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
    };

    const getStatusBadge = (status) => {
        const colors = { pending: 'warning', confirmed: 'info', shipped: 'primary', delivered: 'success', cancelled: 'danger' };
        return <span className={`badge badge-${colors[status]}`}>{status}</span>;
    };

    if (loading) return <div className="loading">Loading orders...</div>;

    return (
        <div className="page-container">
            <h1>My Orders</h1>
            <div className="tabs">
                <button className={`tab ${activeTab === 'my' ? 'active' : ''}`} onClick={() => setActiveTab('my')}>My Orders</button>
                <button className={`tab ${activeTab === 'seller' ? 'active' : ''}`} onClick={() => setActiveTab('seller')}>Received Orders</button>
            </div>

            {activeTab === 'my' ? (
                <div className="table-container">
                    {orders.length === 0 ? (
                        <p className="no-results">No orders yet.</p>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Resource</th>
                                    <th>Quantity</th>
                                    <th>Total</th>
                                    <th>Seller</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((o) => (
                                    <tr key={o.id}>
                                        <td>{o.resource_title}</td>
                                        <td>{o.quantity} {o.unit}</td>
                                        <td>${o.total_price}</td>
                                        <td>{o.seller_name}</td>
                                        <td>{getStatusBadge(o.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            ) : (
                <div className="table-container">
                    {sellerOrders.length === 0 ? (
                        <p className="no-results">No orders received.</p>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Resource</th>
                                    <th>Buyer</th>
                                    <th>Qty</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sellerOrders.map((o) => (
                                    <tr key={o.id}>
                                        <td>{o.resource_title}</td>
                                        <td>{o.buyer_name}</td>
                                        <td>{o.quantity}</td>
                                        <td>${o.total_price}</td>
                                        <td>{getStatusBadge(o.status)}</td>
                                        <td>
                                            {o.status === 'pending' && (
                                                <>
                                                    <button className="btn btn-sm btn-success" onClick={() => updateStatus(o.id, 'confirmed')}>Confirm</button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => updateStatus(o.id, 'cancelled')}>Cancel</button>
                                                </>
                                            )}
                                            {o.status === 'confirmed' && (
                                                <button className="btn btn-sm btn-primary" onClick={() => updateStatus(o.id, 'shipped')}>Ship</button>
                                            )}
                                            {o.status === 'shipped' && (
                                                <button className="btn btn-sm btn-success" onClick={() => updateStatus(o.id, 'delivered')}>Delivered</button>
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

export default Orders;
