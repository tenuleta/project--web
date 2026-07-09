import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FaUsers, FaTractor, FaBoxOpen, FaClipboardList, FaCalendarAlt, FaDollarSign } from 'react-icons/fa';

const Admin = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [pendingListings, setPendingListings] = useState({ equipment: [], resources: [] });
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        try {
            const [statsRes, usersRes, pendingRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/users'),
                api.get('/admin/pending-listings')
            ]);
            setStats(statsRes.data);
            setUsers(usersRes.data);
            setPendingListings(pendingRes.data);
        } catch (err) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (id) => {
        try {
            await api.patch(`/admin/users/${id}/toggle-status`);
            toast.success('User status updated');
            fetchAdminData();
        } catch (err) {
            toast.error('Failed');
        }
    };

    const approveListing = async (id, type) => {
        try {
            await api.patch(`/admin/listings/${id}/approve`, { type });
            toast.success('Listing approved');
            fetchAdminData();
        } catch (err) {
            toast.error('Failed');
        }
    };

    const rejectListing = async (id, type) => {
        try {
            await api.patch(`/admin/listings/${id}/reject`, { type });
            toast.success('Listing rejected');
            fetchAdminData();
        } catch (err) {
            toast.error('Failed');
        }
    };

    if (loading) return <div className="loading">Loading admin panel...</div>;

    return (
        <div className="page-container">
            <h1>Admin Dashboard</h1>
            <div className="tabs">
                <button className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
                <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Users</button>
                <button className={`tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>Pending Listings</button>
            </div>

            {activeTab === 'dashboard' && stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <FaUsers className="stat-icon" />
                        <div>
                            <h3>{stats.total_users}</h3>
                            <p>Total Users</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <FaTractor className="stat-icon" />
                        <div>
                            <h3>{stats.total_equipment}</h3>
                            <p>Equipment</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <FaBoxOpen className="stat-icon" />
                        <div>
                            <h3>{stats.total_resources}</h3>
                            <p>Resources</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <FaCalendarAlt className="stat-icon" />
                        <div>
                            <h3>{stats.total_bookings}</h3>
                            <p>Bookings</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <FaClipboardList className="stat-icon" />
                        <div>
                            <h3>{stats.total_orders}</h3>
                            <p>Orders</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <FaDollarSign className="stat-icon" />
                        <div>
                            <h3>${stats.total_revenue?.toFixed(2)}</h3>
                            <p>Total Revenue</p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td>{u.full_name}</td>
                                    <td>{u.email}</td>
                                    <td><span className="badge badge-info">{u.role}</span></td>
                                    <td><span className={`badge badge-${u.is_active ? 'success' : 'danger'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                                    <td>
                                        <button className={`btn btn-sm ${u.is_active ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleUserStatus(u.id)}>
                                            {u.is_active ? 'Deactivate' : 'Activate'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'pending' && (
                <div>
                    <h2>Pending Equipment ({pendingListings.equipment.length})</h2>
                    <div className="table-container">
                        {pendingListings.equipment.length === 0 ? (
                            <p>No pending equipment listings.</p>
                        ) : (
                            <table className="data-table">
                                <thead>
                                    <tr><th>Title</th><th>Owner</th><th>Price/Day</th><th>Actions</th></tr>
                                </thead>
                                <tbody>
                                    {pendingListings.equipment.map((e) => (
                                        <tr key={e.id}>
                                            <td>{e.title}</td>
                                            <td>{e.owner_name}</td>
                                            <td>${e.price_per_day}</td>
                                            <td>
                                                <button className="btn btn-sm btn-success" onClick={() => approveListing(e.id, 'equipment')}>Approve</button>
                                                <button className="btn btn-sm btn-danger" onClick={() => rejectListing(e.id, 'equipment')}>Reject</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <h2>Pending Resources ({pendingListings.resources.length})</h2>
                    <div className="table-container">
                        {pendingListings.resources.length === 0 ? (
                            <p>No pending resource listings.</p>
                        ) : (
                            <table className="data-table">
                                <thead>
                                    <tr><th>Title</th><th>Seller</th><th>Price</th><th>Actions</th></tr>
                                </thead>
                                <tbody>
                                    {pendingListings.resources.map((r) => (
                                        <tr key={r.id}>
                                            <td>{r.title}</td>
                                            <td>{r.seller_name}</td>
                                            <td>${r.price}</td>
                                            <td>
                                                <button className="btn btn-sm btn-success" onClick={() => approveListing(r.id, 'resource')}>Approve</button>
                                                <button className="btn btn-sm btn-danger" onClick={() => rejectListing(r.id, 'resource')}>Reject</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;
