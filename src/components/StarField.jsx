import { useMemo } from 'react';
import PropTypes from 'prop-types';

const STAR_SIZE_MIN = 1;
const STAR_SIZE_RANGE = 2;
const TWINKLE_DURATION_MIN = 2;
const TWINKLE_DURATION_RANGE = 3;
const TWINKLE_MAX_DELAY = 5;
const OPACITY_MIN = 0.3;
const OPACITY_RANGE = 0.7;
const POSITION_RANGE = 100;

export default function StarField({ count = 200 }) {
  const stars = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const top = Math.random() * POSITION_RANGE;
      const left = Math.random() * POSITION_RANGE;
      const size = STAR_SIZE_MIN + Math.random() * STAR_SIZE_RANGE;
      const duration = TWINKLE_DURATION_MIN + Math.random() * TWINKLE_DURATION_RANGE;
      const delay = Math.random() * TWINKLE_MAX_DELAY;
      const opacity = OPACITY_MIN + Math.random() * OPACITY_RANGE;
      
      return { id: i, top, left, size, duration, delay, opacity };
    });
  }, [count]);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
      overflow: 'hidden'
    }}>
      {stars.map((star) => (
        <div
          key={star.id}
          style={{
            position: 'absolute',
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: '#FFFFFF',
            borderRadius: '50%',
            opacity: star.opacity,
            animation: `twinkle ${star.duration}s ease-in-out infinite ${star.delay}s`
          }}
        />
      ))}
    </div>
  );
}

StarField.propTypes = {
  count: PropTypes.number,
};
