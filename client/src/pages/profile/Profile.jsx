import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
    const { user, fetchProfile } = useAuth();
    const [formData, setFormData] = useState({
        full_name: user?.full_name || '',
        phone: user?.phone || '',
        address: user?.address || ''
    });
    const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
    const [activeTab, setActiveTab] = useState('profile');

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put('/auth/profile', formData);
            await fetchProfile();
            toast.success('Profile updated!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwordForm.new_password !== passwordForm.confirm_password) {
            return toast.error('Passwords do not match');
        }
        try {
            await api.put('/auth/change-password', {
                current_password: passwordForm.current_password,
                new_password: passwordForm.new_password
            });
            toast.success('Password changed!');
            setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed');
        }
    };

    return (
        <div className="page-container">
            <h1>My Profile</h1>
            <div className="tabs">
                <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Edit Profile</button>
                <button className={`tab ${activeTab === 'password' ? 'active' : ''}`} onClick={() => setActiveTab('password')}>Change Password</button>
            </div>

            {activeTab === 'profile' ? (
                <form className="form-card" onSubmit={handleUpdate}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" value={user?.email} disabled />
                    </div>
                    <div className="form-group">
                        <label>Role</label>
                        <input type="text" value={user?.role} disabled />
                    </div>
                    <div className="form-group">
                        <label>Phone</label>
                        <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Address</label>
                        <textarea value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} rows="3" />
                    </div>
                    <button type="submit" className="btn btn-primary">Update Profile</button>
                </form>
            ) : (
                <form className="form-card" onSubmit={handleChangePassword}>
                    <div className="form-group">
                        <label>Current Password</label>
                        <input type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>New Password</label>
                        <input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} required minLength="6" />
                    </div>
                    <div className="form-group">
                        <label>Confirm New Password</label>
                        <input type="password" value={passwordForm.confirm_password} onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Change Password</button>
                </form>
            )}
        </div>
    );
};

export default Profile;
