import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import StarField from './StarField';
import SplashGlobe from './SplashGlobe';

const SPLASH_READY_DELAY_MS = 600;
const SPLASH_EXIT_DURATION_MS = 900;

export default function SplashScreen({ onEnter }) {
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), SPLASH_READY_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => onEnter(), SPLASH_EXIT_DURATION_MS);
  };

  return (
    <motion.div
      className={`splash-screen ${exiting ? 'cinematic-exit' : ''}`}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        background: '#000510',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
      }}
      onClick={handleEnter}
    >
      {/* Deep space background gradient */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 40% 40%, #0a1628 0%, #020817 50%, #000510 100%)',
        zIndex: 0,
      }} />

      {/* Stars */}
      <StarField count={250} />

      {/* Milky Way / Nebula glow — right side (like ElectVerse) */}
      <div style={{
        position: 'absolute',
        right: '-8%',
        top: '5%',
        width: '50%',
        height: '90%',
        background: 'radial-gradient(ellipse at 55% 45%, rgba(100,150,255,0.18) 0%, rgba(180,160,100,0.08) 35%, transparent 65%)',
        filter: 'blur(25px)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      {/* Secondary nebula wisps */}
      <div style={{
        position: 'absolute',
        right: '5%',
        top: '15%',
        width: '30%',
        height: '60%',
        background: 'radial-gradient(ellipse at 50% 50%, rgba(120,180,255,0.12) 0%, rgba(200,200,150,0.06) 40%, transparent 70%)',
        filter: 'blur(35px)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      {/* Left side subtle star cluster */}
      <div style={{
        position: 'absolute',
        left: '-5%',
        top: '30%',
        width: '20%',
        height: '40%',
        background: 'radial-gradient(circle, rgba(100,200,255,0.06) 0%, transparent 70%)',
        filter: 'blur(20px)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      {/* Subtle atmospheric halo — barely visible */}
      <div style={{
        position: 'absolute',
        top: '5%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'transparent',
        boxShadow: '0 0 80px 30px rgba(60, 120, 200, 0.04)',
        pointerEvents: 'none',
        zIndex: 2,
      }} />

      {/* Shimmer layer */}
      <div className="shimmer-layer" style={{ zIndex: 1 }} />

      <AnimatePresence>
        {ready && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              zIndex: 5,
            }}
          >
            {/* Clean 3D Globe — no rings, no labels */}
            <SplashGlobe />

            {/* Typography anchored at bottom — like ElectVerse's preloader-text */}
            <div style={{
              position: 'absolute',
              bottom: '6vh',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
              zIndex: 10,
              width: '100%',
              maxWidth: '800px',
            }}>
              <motion.h1
                className="stagger-1"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(3.5rem, 9vw, 7rem)',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  textShadow: '0 6px 40px rgba(0,0,0,0.9), 0 0 30px rgba(0, 245, 255, 0.2)',
                  margin: 0,
                  lineHeight: 1,
                  letterSpacing: '0.08em',
                }}
              >
                CarbonIQ
              </motion.h1>

              <motion.p
                className="stagger-2"
                style={{
                  fontFamily: 'var(--font-data)',
                  fontSize: '0.8rem',
                  color: 'rgba(0, 245, 255, 0.55)',
                  letterSpacing: '0.5em',
                  textTransform: 'uppercase',
                  marginTop: '12px',
                }}
              >
                Track · Understand · Reduce
              </motion.p>

              <motion.p
                className="stagger-3 pulse-cta"
                style={{
                  fontSize: '0.75rem',
                  letterSpacing: '4px',
                  color: 'rgba(255,255,255,0.35)',
                  textTransform: 'uppercase',
                  marginTop: '36px',
                }}
              >
                Click anywhere to enter
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

SplashScreen.propTypes = {
  onEnter: PropTypes.func.isRequired,
};
