import React, { useState } from 'react';
import { Calendar, Clock, FileText, Users, X, Loader2 } from 'lucide-react';
import bookingService from '../../services/bookingService';

const modalOverlay = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.4)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 100,
  padding: '16px',
};

const modalContent = {
  background: '#ffffff',
  borderRadius: '24px',
  width: '100%',
  maxWidth: '520px',
  maxHeight: '90vh',
  overflowY: 'auto',
  boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle = {
  padding: '24px',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  position: 'sticky',
  top: 0,
  background: '#ffffff',
  zIndex: 10,
  borderRadius: '24px 24px 0 0',
};

const formStyle = {
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
};

const labelStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '0.875rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '8px',
};

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  fontSize: '0.9375rem',
  color: '#0f172a',
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: '12px',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
  boxSizing: 'border-box'
};

const btnPrimary = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 24px',
  fontSize: '0.9375rem',
  fontWeight: 600,
  color: '#ffffff',
  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
  border: 'none',
  borderRadius: '12px',
  cursor: 'pointer',
  boxShadow: '0 4px 14px rgba(79, 70, 229, 0.3)',
};

const btnSecondary = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '12px 24px',
  fontSize: '0.9375rem',
  fontWeight: 600,
  color: '#475569',
  background: '#ffffff',
  border: '1px solid #cbd5e1',
  borderRadius: '12px',
  cursor: 'pointer',
};

const EditBookingModal = ({ booking, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    resourceId: booking.resourceId, // Keep original resource ID
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    purpose: booking.purpose || '',
    expectedAttendees: booking.expectedAttendees || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await bookingService.editBooking(booking.id, {
        resourceId: formData.resourceId,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        purpose: formData.purpose,
        expectedAttendees: formData.expectedAttendees ? parseInt(formData.expectedAttendees) : null,
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to edit booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={modalOverlay} onClick={onClose}>
      <div style={modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyle}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
            Edit Booking
          </h2>
          <button 
            type="button" 
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          {error && (
            <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#b91c1c', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          <div>
            <label style={labelStyle}><Calendar size={16} /> Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              min={new Date().toISOString().split('T')[0]}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={labelStyle}><Clock size={16} /> Start Time</label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}><Clock size={16} /> End Time</label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}><FileText size={16} /> Purpose</label>
            <textarea
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              required
              rows={3}
              style={{ ...inputStyle, resize: 'vertical' }}
              placeholder="Why do you need this resource?"
            />
          </div>

          <div>
            <label style={labelStyle}><Users size={16} /> Expected Attendees (Optional)</label>
            <input
              type="number"
              name="expectedAttendees"
              value={formData.expectedAttendees}
              onChange={handleChange}
              min="1"
              style={inputStyle}
              placeholder="e.g. 10"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={btnSecondary} disabled={loading}>
              Cancel
            </button>
            <button type="submit" style={btnPrimary} disabled={loading}>
              {loading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBookingModal;
