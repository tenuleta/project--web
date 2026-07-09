import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FaCloudUploadAlt, FaTimes } from 'react-icons/fa';

const ResourceCreate = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        title: '', description: '', price: '', quantity: '', unit: 'pieces', category_id: '', location: ''
    });
    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        api.get('/admin/categories').then(({ data }) => setCategories(data.filter(c => c.type === 'resource'))).catch(() => {});
    }, [user, navigate]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + images.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
        }
        setImages(prev => [...prev, ...files]);
        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = (ev) => setPreviews(prev => [...prev, ev.target.result]);
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append('quantity', form.quantity);
            formData.append('unit', form.unit);
            formData.append('category_id', form.category_id);
            formData.append('location', form.location);
            images.forEach(img => formData.append('images', img));

            await api.post('/resources', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Resource listing created! Awaiting admin approval.');
            navigate('/resources');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create listing');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>List Resource for Sale</h1>
                <p>Fill in the details and upload images of your product</p>
            </div>

            <form className="form-card" onSubmit={handleSubmit} style={{ maxWidth: '700px' }}>
                <div className="form-group">
                    <label>Title *</label>
                    <input type="text" name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Organic Wheat Seeds" />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea name="description" value={form.description} onChange={handleChange} rows="4" placeholder="Describe your product, its benefits, and usage instructions..." />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Price ($) *</label>
                        <input type="number" name="price" value={form.price} onChange={handleChange} required min="0" step="0.01" placeholder="45.00" />
                    </div>
                    <div className="form-group">
                        <label>Category</label>
                        <select name="category_id" value={form.category_id} onChange={handleChange}>
                            <option value="">Select category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Quantity *</label>
                        <input type="number" name="quantity" value={form.quantity} onChange={handleChange} required min="1" placeholder="500" />
                    </div>
                    <div className="form-group">
                        <label>Unit</label>
                        <select name="unit" value={form.unit} onChange={handleChange}>
                            <option value="pieces">Pieces</option>
                            <option value="kg">Kilograms (kg)</option>
                            <option value="liters">Liters</option>
                            <option value="bags">Bags</option>
                            <option value="tons">Tons</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label>Location</label>
                    <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="City or region" />
                </div>

                <div className="form-group">
                    <label>Images (up to 5)</label>
                    <div className="image-upload-area">
                        <input type="file" accept="image/*" multiple onChange={handleImageChange} id="image-upload" style={{ display: 'none' }} />
                        <label htmlFor="image-upload" className="upload-btn">
                            <FaCloudUploadAlt /> Choose Images
                        </label>
                        <span className="upload-hint">JPEG, PNG, GIF, WebP (max 5MB each)</span>
                    </div>
                    {previews.length > 0 && (
                        <div className="image-preview-grid">
                            {previews.map((src, i) => (
                                <div key={i} className="preview-item">
                                    <img src={src} alt={`Preview ${i + 1}`} />
                                    <button type="button" className="remove-btn" onClick={() => removeImage(i)}>
                                        <FaTimes />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create Listing'}
                </button>
            </form>
        </div>
    );
};

export default ResourceCreate;
