import { useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getSubtypesForCategory,
  calculateActivityEmission,
  getUnitLabel,
  CATEGORY_META,
} from '../utils/calculator';

const CATEGORIES = ['transport', 'energy', 'food'];
const MAX_QUANTITY_LIMIT = 100000;

function sanitizeInput(str) {
  if (!str) return '';
  return str.replace(/[<>"']/g, ''); // Basic strip
}

export default function ActivityLogger({ profile, onSave, onClose }) {
  const [category, setCategory] = useState('transport');
  const [subtype, setSubtype] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [activityDate, setActivityDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const subtypes = getSubtypesForCategory(category);
  const selectedSubtype = subtypes.find(s => s.value === subtype);

  // Calculate preview
  let preview = 0;
  if (subtype && quantity && Number(quantity) > 0) {
    preview = calculateActivityEmission(
      { category, subtype, quantity: Number(quantity) },
      profile
    );
  }

  function handleCategoryChange(cat) {
    setCategory(sanitizeInput(cat));
    setSubtype('');
    setQuantity('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!subtype) {
      setError('Please select an activity type.');
      return;
    }

    const numQuantity = Number(quantity);
    if (quantity === '' || isNaN(numQuantity) || numQuantity < 0) {
      setError('Please enter a valid positive number.');
      return;
    }
    if (numQuantity > MAX_QUANTITY_LIMIT) {
      setError(`Quantity exceeds maximum allowed limit (${MAX_QUANTITY_LIMIT.toLocaleString()}).`);
      return;
    }

    onSave({
      category: sanitizeInput(category),
      subtype: sanitizeInput(subtype),
      quantity: numQuantity,
      unit: sanitizeInput(selectedSubtype?.unit || ''),
      activityDate: sanitizeInput(activityDate),
      co2eKg: preview,
      label: sanitizeInput(selectedSubtype?.label || subtype),
    });

    // Reset form
    setSubtype('');
    setQuantity('');
    setError('');
  }

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
    >
      <motion.div
        className="glass-card-solid modal-content"
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{ position: 'relative' }}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close modal">✕</button>

        <h2 className="modal-title">
          📝 Log Activity
        </h2>

        {/* Category tabs */}
        <div className="category-tabs">
          {CATEGORIES.map(cat => {
            const meta = CATEGORY_META[cat];
            return (
              <button
                key={cat}
                className={`category-tab ${category === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {meta.icon} {meta.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Subtype selector */}
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label" htmlFor="activityType">Activity Type</label>
            <select
              id="activityType"
              className="form-select"
              value={subtype}
              onChange={(e) => {
                setSubtype(e.target.value);
                setError('');
              }}
              required
            >
              <option value="">Select type...</option>
              {subtypes.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label" htmlFor="quantity">
              Quantity {selectedSubtype ? `(${getUnitLabel(selectedSubtype.unit)})` : ''}
            </label>
            <input
              id="quantity"
              aria-describedby={error ? "quantity-error" : undefined}
              type="number"
              className="form-input"
              placeholder={selectedSubtype ? `Enter ${getUnitLabel(selectedSubtype.unit)}...` : 'Select a type first'}
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                setError('');
              }}
              min="0"
              step="any"
              required
              disabled={!subtype}
            />
            {error && (
              <div id="quantity-error" role="alert" aria-live="polite" style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px' }}>
                {error}
              </div>
            )}
          </div>

          {/* Date */}
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label" htmlFor="activityDate">Date</label>
            <input
              id="activityDate"
              type="date"
              className="form-input"
              value={activityDate}
              onChange={(e) => setActivityDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          {/* Emission preview */}
          <AnimatePresence>
            {preview > 0 && !error && (
              <motion.div
                className="emission-preview"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                role="status"
                aria-live="polite"
              >
                <div className="emission-preview-value">
                  {preview.toFixed(2)}
                </div>
                <div className="emission-preview-label">
                  kg CO₂e estimated
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary w-full"
            style={{ marginTop: '20px', width: '100%' }}
            disabled={!subtype || !quantity || Number(quantity) <= 0}
          >
            ➕ Log Activity
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

ActivityLogger.propTypes = {
  profile: PropTypes.shape({
    region: PropTypes.string,
    energyTariff: PropTypes.string,
  }).isRequired,
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};
