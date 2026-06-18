import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import CountUp from './CountUp';

const GAUGE_RADIUS = 120;
const GAUGE_STROKE_WIDTH = 16;

export default function FootprintGauge({ totalFootprint, max = 5000 }) {
  const radius = GAUGE_RADIUS;
  const strokeWidth = GAUGE_STROKE_WIDTH;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const strokeDashoffset = useMemo(() => {
    const clampedValue = Math.min(Math.max(totalFootprint, 0), max);
    const progress = clampedValue / max;
    return circumference - progress * circumference;
  }, [totalFootprint, max, circumference]);

  return (
    <div style={{ position: 'relative', width: radius * 2, height: radius * 2, margin: '0 auto' }}>
      <svg
        height={radius * 2}
        width={radius * 2}
        style={{ transform: 'rotate(-90deg)' }}
      >
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00FF88" />
            <stop offset="50%" stopColor="#00F5FF" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Background track */}
        <circle
          stroke="rgba(0, 245, 255, 0.1)"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        
        {/* Progress ring */}
        <motion.circle
          stroke="url(#gaugeGradient)"
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          filter="url(#glow)"
        />
      </svg>
      
      {/* Center content */}
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2.5rem',
          fontWeight: 700,
          color: 'var(--cyan-main)',
          textShadow: '0 0 20px var(--cyan-glow)',
          lineHeight: 1
        }}>
          <CountUp value={totalFootprint} decimals={1} />
        </div>
        <div style={{
          fontFamily: 'var(--font-data)',
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
          marginTop: '8px'
        }}>
          kg CO₂e
        </div>
      </div>
    </div>
  );
}

FootprintGauge.propTypes = {
  totalFootprint: PropTypes.number.isRequired,
  max: PropTypes.number,
};
