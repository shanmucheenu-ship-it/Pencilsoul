import React from 'react';
import { User, Sparkles, ArrowRight, Image, ChevronRight } from 'lucide-react';
import mainPortrait from '../assets/main_portrait.png';
import framedPortrait from '../assets/framed_portrait.png';
import unframedPortrait from '../assets/unframed_portrait.png';
import logoImg from '../assets/logo.png';

export default function Hero({ onBookClick, onAdminClick }) {
  return (
    <div className="canvas-content">
      {/* Left Area: Hero Portrait Sketch */}
      <section className="sketch-section">
        <div className="sketch-container">
          <img 
            src={mainPortrait} 
            alt="Hand-drawn custom pencil portrait sketch" 
            className="sketch-image" 
          />
          <div className="sketch-overlay"></div>
        </div>
      </section>

      {/* Right Area: Brand Header & Content details */}
      <section className="hero-section">
        {/* Brand Header & Profile */}
        <header className="brand-header">
          <div className="brand-logo-container">
            <img src={logoImg} alt="Pencil Soul Studio Logo" className="brand-logo-image" />
          </div>
          <button className="profile-button" aria-label="User Account">
            <User size={20} />
          </button>
        </header>

        {/* Hero Title & Details */}
        <div className="hero-details-container">
          <div className="hero-tagline">
            <Sparkles className="tagline-icon" />
            <span>Premium Custom Pencil Portraits</span>
            <Sparkles className="tagline-icon" />
          </div>
          
          <h2 className="hero-heading">
            Your Memories,<br />Drawn to Perfection.
          </h2>
          
          <p className="hero-description">
            Handcrafted pencil portraits that capture emotions, preserve memories, and tell your story beautifully.
          </p>

          {/* Call to Actions */}
          <div className="cta-button-row">
            <button className="btn-primary" onClick={() => onBookClick('framed')}>
              Book Now <ArrowRight size={16} />
            </button>
            <button className="btn-secondary" onClick={() => alert('Our portfolio section is coming soon! Scroll down to check booking options.')}>
              View Samples <Image size={16} />
            </button>
          </div>
        </div>

        {/* Choice Booking Cards */}
        <div className="booking-options-container">
          {/* Card 1: Book Portrait (With Frame) */}
          <div className="booking-card" onClick={() => onBookClick('framed')}>
            <div className="card-thumbnail-container">
              <img 
                src={framedPortrait} 
                alt="Portrait with frame" 
                className="card-thumbnail"
              />
            </div>
            
            <div className="card-text-container">
              <h3 className="card-title">Book Portrait</h3>
              <p className="card-description">Order a custom pencil portrait with a premium frame.</p>
            </div>
            
            <button className="card-action-btn" aria-label="Book Portrait with Premium Frame">
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Card 2: Book Portrait Without Frame */}
          <div className="booking-card" onClick={() => onBookClick('unframed')}>
            <div className="card-thumbnail-container">
              <img 
                src={unframedPortrait} 
                alt="Portrait sketch without frame" 
                className="card-thumbnail"
              />
            </div>
            
            <div className="card-text-container">
              <h3 className="card-title">Book Portrait Without Frame</h3>
              <p className="card-description">Order a custom pencil portrait without frame.</p>
            </div>
            
            <button className="card-action-btn" aria-label="Book Portrait Without Frame">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Mobile-only contact footer */}
        <footer className="mobile-footer" role="contentinfo">
          <div className="footer-contacts">
            <a href="tel:+918754096554" className="footer-link">+91 87540 96554</a>
            <span className="footer-separator">•</span>
            <a href="mailto:samsebestin07@gmail.com" className="footer-link">samsebestin07@gmail.com</a>
          </div>
          <div className="footer-details">
            <span>Coimbatore, India</span>
            <span className="footer-separator">•</span>
            <span>Open 24/7</span>
          </div>
          <div className="footer-socials">
            <a href="https://www.instagram.com/its_me_sebestin_10?igsh=OXRweTl5dDJ5YW1q" target="_blank" rel="noopener noreferrer" className="footer-social-btn">
              Instagram
            </a>
            <span className="footer-separator">|</span>
            <a href="https://wa.me/918754096554" target="_blank" rel="noopener noreferrer" className="footer-social-btn">
              WhatsApp
            </a>
          </div>
          <div className="footer-admin">
            <button className="footer-admin-link-btn" onClick={onAdminClick}>
              Admin Login
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
