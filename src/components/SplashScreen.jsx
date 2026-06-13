import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StarField from './StarField';
import EarthGlobe from './EarthGlobe';

export default function SplashScreen({ onEnter }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="splash-screen"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <StarField count={150} />
      
      {/* Top Left and Bottom Right Radial Blobs */}
      <div style={{
        position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw',
        background: 'rgba(0, 245, 255, 0.15)', filter: 'blur(80px)', borderRadius: '50%', zIndex: 0
      }} />
      <div style={{
        position: 'absolute', bottom: '-10%', right: '-10%', width: '50vw', height: '50vw',
        background: 'rgba(124, 58, 237, 0.15)', filter: 'blur(80px)', borderRadius: '50%', zIndex: 0
      }} />

      <AnimatePresence>
        {ready && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            {/* 3D WebGL Earth */}
            <EarthGlobe />

            {/* Typography & CTA */}
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '4rem',
              fontWeight: 800,
              color: '#F0FEFF',
              textShadow: '0 0 20px #00F5FF, 0 0 40px #00F5FF',
              margin: 0,
              lineHeight: 1
            }}>
              CarbonIQ
            </h1>
            
            <p style={{
              fontFamily: 'var(--font-data)',
              fontSize: '0.75rem',
              color: 'var(--cyan-main)',
              opacity: 0.8,
              letterSpacing: '0.4em',
              textTransform: 'uppercase',
              marginTop: '16px',
              marginBottom: '40px'
            }}>
              Track · Understand · Reduce
            </p>

            <motion.button
              onClick={onEnter}
              whileHover={{ scale: 1.05, boxShadow: '0 0 30px #00F5FF' }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: 'linear-gradient(135deg, #00F5FF, #00FF88)',
                color: '#020817',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1rem',
                padding: '16px 48px',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                letterSpacing: '0.1em',
                transition: 'all 0.3s ease'
              }}
            >
              INITIALISE SYSTEM
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
