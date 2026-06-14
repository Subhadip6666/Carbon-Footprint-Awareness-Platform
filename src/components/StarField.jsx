import { useMemo } from 'react';
import PropTypes from 'prop-types';

export default function StarField({ count = 200 }) {
  const stars = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const top = Math.random() * 100;
      const left = Math.random() * 100;
      const size = 1 + Math.random() * 2; // 1-3px
      const duration = 2 + Math.random() * 3; // 2s - 5s
      const delay = Math.random() * 5;
      const opacity = 0.3 + Math.random() * 0.7; // 0.3 - 1.0
      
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
