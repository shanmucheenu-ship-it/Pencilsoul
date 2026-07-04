import React, { useState, useEffect } from 'react';
import { X, Upload, CheckCircle, FileImage } from 'lucide-react';
import { supabase } from '../supabase';

export default function BookingModal({ isOpen, onClose, initialFrameType }) {
  const [frameType, setFrameType] = useState(initialFrameType || 'framed');
  const [size, setSize] = useState('A3');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync initial frame type when modal opens or change initial selection
  useEffect(() => {
    if (initialFrameType) {
      setFrameType(initialFrameType);
    }
  }, [initialFrameType, isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB. Please upload a smaller image.");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB. Please upload a smaller image.");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      let imageUrl = '';

      // Check if Supabase is actually configured
      const isSupabaseConfigured = 
        import.meta.env.VITE_SUPABASE_URL && 
        !import.meta.env.VITE_SUPABASE_URL.includes("your-project-id");

      if (isSupabaseConfigured) {
        // Upload photo to Supabase storage if file is present
        if (imageFile) {
          const fileExt = imageFile.name.split('.').pop();
          const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
          const filePath = `reference_photos/${fileName}`;

          const { error: uploadError, data } = await supabase.storage
            .from('portraits')
            .upload(filePath, imageFile);

          if (uploadError) {
            console.error("Storage upload failed, trying to save booking data anyway:", uploadError.message);
          } else {
            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('portraits')
              .getPublicUrl(filePath);
            imageUrl = publicUrl;
          }
        }

        // Insert row in table
        const { error: insertError } = await supabase
          .from('bookings')
          .insert([
            {
              customer_name: name,
              customer_email: email,
              customer_phone: phone,
              delivery_address: address,
              frame_type: frameType,
              portrait_size: size,
              reference_photo_url: imageUrl,
              status: 'pending',
              created_at: new Date().toISOString()
            }
          ]);

        if (insertError) {
          throw new Error(insertError.message);
        }
      } else {
        // Mock API submission when Supabase environment variables are missing
        console.log("Supabase is not configured. Mocking API submit...");
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      setIsSuccess(true);
    } catch (err) {
      console.error("Error submitting booking:", err);
      setErrorMsg(err.message || 'Something went wrong. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setImageFile(null);
    setImagePreview('');
    setIsSuccess(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleResetAndClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Modal Header */}
        <div className="modal-header">
          <h2 className="modal-title">{isSuccess ? 'Booking Submitted' : 'Book Custom Sketch'}</h2>
          <button className="modal-close-btn" onClick={handleResetAndClose} aria-label="Close modal">
            <X size={24} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {isSuccess ? (
            <div className="success-container">
              <div className="success-icon-container">
                <CheckCircle className="success-icon" />
              </div>
              <h3 className="success-title">Thank You, {name}!</h3>
              <p className="success-message">
                Your booking request for a <strong>{frameType === 'framed' ? 'Framed Portrait' : 'Unframed Portrait'} ({size})</strong> has been received. 
                We will contact you at <strong>{phone}</strong> to confirm custom details and billing.
              </p>
              <button className="btn-primary" onClick={handleResetAndClose} style={{ marginTop: '20px' }}>
                Done
              </button>
            </div>
          ) : (
            <form className="modal-form" onSubmit={handleSubmit}>
              
              {/* Frame & Size Selections */}
              <div className="form-row">
                <div className="form-group">
                  <span className="form-label">Frame Option</span>
                  <div className="form-radio-group">
                    <div 
                      className={`radio-card ${frameType === 'framed' ? 'active' : ''}`}
                      onClick={() => setFrameType('framed')}
                    >
                      <input 
                        type="radio" 
                        name="frameOption" 
                        id="frameFramed" 
                        checked={frameType === 'framed'} 
                        onChange={() => setFrameType('framed')}
                      />
                      <label htmlFor="frameFramed" className="radio-card-label">Premium Frame</label>
                    </div>

                    <div 
                      className={`radio-card ${frameType === 'unframed' ? 'active' : ''}`}
                      onClick={() => setFrameType('unframed')}
                    >
                      <input 
                        type="radio" 
                        name="frameOption" 
                        id="frameUnframed" 
                        checked={frameType === 'unframed'} 
                        onChange={() => setFrameType('unframed')}
                      />
                      <label htmlFor="frameUnframed" className="radio-card-label">Sketch Only</label>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="sizeSelect" className="form-label">Portrait Size</label>
                  <select 
                    id="sizeSelect"
                    className="form-select"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                  >
                    <option value="A4">A4 (8.3" x 11.7")</option>
                    <option value="A3">A3 (11.7" x 16.5") - Recommended</option>
                    <option value="A2">A2 (16.5" x 23.4")</option>
                  </select>
                </div>
              </div>

              {/* Reference Image Drag & Drop */}
              <div className="form-group">
                <span className="form-label">Reference Image</span>
                {!imageFile ? (
                  <div 
                    className="file-upload-container"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('reference-file').click()}
                  >
                    <Upload className="file-upload-icon" />
                    <span className="file-upload-text">
                      Drag & Drop your reference image, or <strong style={{ color: 'var(--color-gold)' }}>browse files</strong>
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-muted)' }}>Max file size: 5MB</span>
                    <input 
                      type="file" 
                      id="reference-file" 
                      accept="image/*" 
                      style={{ display: 'none' }} 
                      onChange={handleFileChange}
                    />
                  </div>
                ) : (
                  <div className="file-preview">
                    {imagePreview && (
                      <img 
                        src={imagePreview} 
                        alt="Preview upload" 
                        style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid rgba(0,0,0,0.1)' }} 
                      />
                    )}
                    <span className="file-preview-name">{imageFile.name}</span>
                    <button type="button" className="file-preview-remove" onClick={removeImage} aria-label="Remove image">
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Contact Information */}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="customerName" className="form-label">Full Name</label>
                  <input 
                    type="text" 
                    id="customerName"
                    className="form-input"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="customerPhone" className="form-label">Phone Number</label>
                  <input 
                    type="tel" 
                    id="customerPhone"
                    className="form-input"
                    placeholder="e.g. +91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="customerEmail" className="form-label">Email Address</label>
                <input 
                  type="email" 
                  id="customerEmail"
                  className="form-input"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerAddress" className="form-label">Delivery Address</label>
                <textarea 
                  id="customerAddress"
                  className="form-textarea"
                  rows="3"
                  placeholder="Enter full address for sketch delivery"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              {errorMsg && (
                <div style={{ color: '#d32f2f', fontSize: '0.85rem', fontWeight: 500 }}>
                  {errorMsg}
                </div>
              )}

              <button 
                type="submit" 
                className="modal-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting request...' : 'Submit Sketch Request'}
              </button>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}
