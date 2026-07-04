import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { ArrowLeft, LogOut, Check, Eye, Trash2, Calendar, User, Phone, Mail, MapPin, Film, Layers } from 'lucide-react';

export default function AdminDashboard({ onBack }) {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activePhoto, setActivePhoto] = useState(null); // Lightbox for photo view

  // Check session storage on mount
  useEffect(() => {
    const sessionAuth = sessionStorage.getItem('admin_authenticated');
    if (sessionAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch bookings from Supabase or LocalStorage fallback
  useEffect(() => {
    if (isAuthenticated) {
      fetchBookings();
    }
  }, [isAuthenticated]);

  const fetchBookings = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      // 1. Try fetching from Supabase
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.warn("Supabase fetch failed, falling back to localStorage:", err.message);
      // 2. Fallback to LocalStorage
      const localBookings = JSON.parse(localStorage.getItem('pencilsoul_bookings') || '[]');
      // Sort local by date descending
      localBookings.sort((a, b) => new Date(b.created_at || b.date) - new Date(a.created_at || a.date));
      setBookings(localBookings);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'sam77') {
      setIsAuthenticated(true);
      setLoginError('');
      sessionStorage.setItem('admin_authenticated', 'true');
    } else {
      setLoginError('Incorrect password. Please try again.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    sessionStorage.removeItem('admin_authenticated');
  };

  const handleAcceptRequest = async (bookingId) => {
    try {
      // Update in state first for snappy UI
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'accepted' } : b));

      // Update in Supabase
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'accepted' })
        .eq('id', bookingId);

      if (error) throw error;
    } catch (err) {
      console.warn("Supabase status update failed, updating locally only:", err.message);
      
      // Update fallback in LocalStorage
      const localBookings = JSON.parse(localStorage.getItem('pencilsoul_bookings') || '[]');
      const updated = localBookings.map(b => b.id === bookingId ? { ...b, status: 'accepted' } : b);
      localStorage.setItem('pencilsoul_bookings', JSON.stringify(updated));
    }
  };

  const handleDeleteRequest = async (bookingId) => {
    if (!window.confirm("Are you sure you want to delete this booking request?")) return;

    try {
      setBookings(prev => prev.filter(b => b.id !== bookingId));

      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId);

      if (error) throw error;
    } catch (err) {
      console.warn("Supabase delete failed, deleting locally only:", err.message);
      
      const localBookings = JSON.parse(localStorage.getItem('pencilsoul_bookings') || '[]');
      const updated = localBookings.filter(b => b.id !== bookingId);
      localStorage.setItem('pencilsoul_bookings', JSON.stringify(updated));
    }
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="admin-login-overlay">
        <div className="login-card">
          <button className="back-to-home" onClick={onBack}>
            <ArrowLeft size={16} /> Back to Studio
          </button>
          
          <h2 className="login-title">Admin Dashboard</h2>
          <p className="login-subtitle">Enter admin password to manage booking requests</p>
          
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
              />
            </div>
            {loginError && <p className="login-error-msg">{loginError}</p>}
            <button type="submit" className="btn-primary login-btn">Login</button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard Screen
  return (
    <div className="admin-dashboard-container">
      {/* Top Header */}
      <header className="admin-header">
        <div className="header-left">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1>Admin Console</h1>
            <p>Pencil Soul Studio bookings manager</p>
          </div>
        </div>
        <div className="header-right">
          <button className="refresh-btn" onClick={fetchBookings} disabled={isLoading}>
            Refresh Requests
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="admin-main">
        {isLoading ? (
          <div className="admin-loading-spinner">
            <div className="spinner"></div>
            <p>Fetching sketch requests...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="no-bookings-card">
            <h3>No booking requests found</h3>
            <p>All client sketches requests will appear here once submitted.</p>
          </div>
        ) : (
          <div className="bookings-grid">
            {bookings.map((booking) => (
              <div className={`booking-request-card ${booking.status === 'accepted' ? 'status-accepted' : ''}`} key={booking.id}>
                {/* Header Info */}
                <div className="card-top">
                  <div className="status-badge">
                    {booking.status === 'accepted' ? 'Accepted' : 'Pending'}
                  </div>
                  <div className="card-date">
                    <Calendar size={14} />
                    <span>{new Date(booking.created_at || booking.date).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="customer-info-section">
                  <h3 className="customer-name-heading">
                    <User size={16} className="info-icon" /> {booking.customer_name}
                  </h3>
                  
                  <div className="info-row">
                    <Phone size={14} className="info-icon" />
                    <a href={`tel:${booking.customer_phone}`}>{booking.customer_phone}</a>
                  </div>
                  
                  <div className="info-row">
                    <Mail size={14} className="info-icon" />
                    <a href={`mailto:${booking.customer_email}`}>{booking.customer_email}</a>
                  </div>

                  <div className="info-row align-start">
                    <MapPin size={14} className="info-icon mt-2" />
                    <span>{booking.delivery_address}</span>
                  </div>
                </div>

                {/* Preference Options */}
                <div className="request-preferences-section">
                  <div className="pref-badge">
                    <Layers size={12} />
                    <span>Size: {booking.portrait_size}</span>
                  </div>
                  <div className="pref-badge">
                    <Film size={12} />
                    <span>{booking.frame_type === 'framed' ? 'Framed Sketch' : 'Unframed Sketch'}</span>
                  </div>
                </div>

                {/* Reference Photo Area */}
                {booking.reference_photo_url && (
                  <div className="reference-photo-preview" onClick={() => setActivePhoto(booking.reference_photo_url)}>
                    <img src={booking.reference_photo_url} alt="Client Reference Photo" />
                    <div className="photo-hover-overlay">
                      <Eye size={18} />
                      <span>View Reference</span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="card-actions-row">
                  {booking.status !== 'accepted' && (
                    <button 
                      className="btn-accept-request" 
                      onClick={() => handleAcceptRequest(booking.id)}
                    >
                      <Check size={16} /> Accept Request
                    </button>
                  )}
                  <button 
                    className="btn-delete-request" 
                    onClick={() => handleDeleteRequest(booking.id)}
                    aria-label="Delete Request"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Lightbox Modal for Photo */}
      {activePhoto && (
        <div className="photo-lightbox-modal" onClick={() => setActivePhoto(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close-btn" onClick={() => setActivePhoto(null)}>×</button>
            <img src={activePhoto} alt="High resolution reference photo" />
          </div>
        </div>
      )}
    </div>
  );
}
