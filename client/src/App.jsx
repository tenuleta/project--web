import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import EquipmentList from './pages/equipment/EquipmentList';
import EquipmentDetail from './pages/equipment/EquipmentDetail';
import EquipmentCreate from './pages/equipment/EquipmentCreate';
import ResourceList from './pages/resources/ResourceList';
import ResourceDetail from './pages/resources/ResourceDetail';
import ResourceCreate from './pages/resources/ResourceCreate';
import Bookings from './pages/bookings/Bookings';
import Orders from './pages/orders/Orders';
import Profile from './pages/profile/Profile';
import Admin from './pages/admin/Admin';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="loading">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    return children;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="loading">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (user.role !== 'admin') return <Navigate to="/" />;
    return children;
};

const AppContent = () => {
    const { loading } = useAuth();

    if (loading) return <div className="loading">Loading AgriLink...</div>;

    return (
        <Router>
            <Navbar />
            <main className="main-content">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/equipment" element={<EquipmentList />} />
                    <Route path="/equipment/new" element={<ProtectedRoute><EquipmentCreate /></ProtectedRoute>} />
                    <Route path="/equipment/:id" element={<EquipmentDetail />} />
                    <Route path="/resources" element={<ResourceList />} />
                    <Route path="/resources/new" element={<ProtectedRoute><ResourceCreate /></ProtectedRoute>} />
                    <Route path="/resources/:id" element={<ResourceDetail />} />
                    <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
                    <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
                </Routes>
            </main>
            <Footer />
        </Router>
    );
};

function App() {
    return (
        <AuthProvider>
            <Toaster position="top-right" />
            <AppContent />
        </AuthProvider>
    );
}

export default App;
