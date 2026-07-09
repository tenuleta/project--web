import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FaMapMarkerAlt, FaDollarSign } from 'react-icons/fa';

const ResourceList = () => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (location) params.location = location;
            const { data } = await api.get('/resources', { params });
            setResources(data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchResources();
    };

    if (loading) return <div className="loading">Loading resources...</div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Agricultural Resources</h1>
                <p>Buy seeds, fertilizers, tools, and more from verified sellers</p>
            </div>

            <form className="search-bar" onSubmit={handleSearch}>
                <input type="text" placeholder="Search resources..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <input type="text" placeholder="Location..." value={location} onChange={(e) => setLocation(e.target.value)} />
                <button type="submit" className="btn btn-primary">Search</button>
            </form>

            <div className="listings-grid">
                {resources.length === 0 ? (
                    <p className="no-results">No resources found.</p>
                ) : (
                    resources.map((item) => (
                        <Link to={`/resources/${item.id}`} key={item.id} className="listing-card">
                            <div className="listing-image">
                                {item.images && JSON.parse(item.images).length > 0 ? (
                                    <img src={`http://localhost:5000${JSON.parse(item.images)[0]}`} alt={item.title} />
                                ) : (
                                    <div className="placeholder-image">No Image</div>
                                )}
                            </div>
                            <div className="listing-info">
                                <h3>{item.title}</h3>
                                <p className="listing-category">{item.category_name}</p>
                                <div className="listing-meta">
                                    <span><FaMapMarkerAlt /> {item.location || 'N/A'}</span>
                                    <span className="price"><FaDollarSign />{item.price} / {item.unit}</span>
                                </div>
                                <p className="listing-stock">Available: {item.quantity} {item.unit}</p>
                                <p className="listing-owner">By {item.seller_name}</p>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
};

export default ResourceList;
