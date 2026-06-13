import { useMemo } from 'react';

export default function StarField({ count = 150 }) {
  const stars = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const top = Math.random() * 100;
      const left = Math.random() * 100;
      const size = Math.random() < 0.5 ? 1 : 2;
      const duration = 2 + Math.random() * 3; // 2s - 5s
      const delay = Math.random() * 5;
      
      return { id: i, top, left, size, duration, delay };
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
            opacity: 0.2,
            animation: `twinkle ${star.duration}s ease-in-out infinite ${star.delay}s`
          }}
        />
      ))}
    </div>
  );
}
