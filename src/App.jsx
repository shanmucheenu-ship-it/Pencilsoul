import React, { useState } from 'react';
import Hero from './components/Hero';
import BookingModal from './components/BookingModal';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalFrameType, setModalFrameType] = useState('framed');
  const [isAdminView, setIsAdminView] = useState(false);

  const openBookingModal = (frameType = 'framed') => {
    setModalFrameType(frameType);
    setIsModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsModalOpen(false);
  };

  if (isAdminView) {
    return <AdminDashboard onBack={() => setIsAdminView(false)} />;
  }

  return (
    <div className="app-container">
      {/* Main artist canvas page */}
      <main className="canvas-frame" role="main">
        <Hero onBookClick={openBookingModal} onAdminClick={() => setIsAdminView(true)} />
      </main>

      {/* Booking details Form Modal */}
      <BookingModal 
        isOpen={isModalOpen} 
        onClose={closeBookingModal} 
        initialFrameType={modalFrameType}
      />
    </div>
  );
}

export default App;
