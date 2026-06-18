import { useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  {
    key: 'region',
    title: 'Where are you based?',
    desc: 'We use regional emission factors for accurate calculations.',
    options: [
      { value: 'UK', icon: '🇬🇧', label: 'United Kingdom' },
      { value: 'US', icon: '🇺🇸', label: 'United States' },
      { value: 'EU', icon: '🇪🇺', label: 'European Union' },
      { value: 'IN', icon: '🇮🇳', label: 'India' },
    ],
  },
  {
    key: 'householdSize',
    title: 'Household size',
    desc: 'How many people live in your home? We calculate per-capita emissions.',
    options: [
      { value: 1, icon: '👤', label: '1 person' },
      { value: 2, icon: '👥', label: '2 people' },
      { value: 3, icon: '👨‍👩‍👦', label: '3 people' },
      { value: 4, icon: '👨‍👩‍👧‍👦', label: '4+ people' },
    ],
  },
  {
    key: 'energyTariff',
    title: 'Energy tariff type',
    desc: 'Your electricity tariff affects Scope 2 emission calculations.',
    options: [
      { value: 'standard', icon: '🔌', label: 'Standard (grid mix)' },
      { value: 'mixed', icon: '🔋', label: 'Mixed (partial renewable)' },
      { value: 'green', icon: '♻️', label: '100% Renewable / Green' },
    ],
  },
  {
    key: 'primaryTransport',
    title: 'Primary transport',
    desc: 'How do you usually get around?',
    options: [
      { value: 'car_petrol', icon: '🚗', label: 'Petrol Car' },
      { value: 'car_diesel', icon: '🚙', label: 'Diesel Car' },
      { value: 'car_electric', icon: '🔋', label: 'Electric Car' },
      { value: 'bus', icon: '🚌', label: 'Bus' },
      { value: 'train', icon: '🚆', label: 'Train / Metro' },
      { value: 'bicycle', icon: '🚴', label: 'Bicycle' },
      { value: 'walk', icon: '🚶', label: 'Walking' },
    ],
  },
];

const SLIDE_DISTANCE_PX = 200;

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? SLIDE_DISTANCE_PX : -SLIDE_DISTANCE_PX,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({
    x: direction > 0 ? -SLIDE_DISTANCE_PX : SLIDE_DISTANCE_PX,
    opacity: 0,
  }),
};

export default function Onboarding({ onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState({
    region: null,
    householdSize: null,
    energyTariff: null,
    primaryTransport: null,
  });

  const step = STEPS[stepIndex];
  const currentAnswer = answers[step.key];
  const isLastStep = stepIndex === STEPS.length - 1;

  function selectOption(value) {
    setAnswers(prev => ({ ...prev, [step.key]: value }));
  }

  function next() {
    if (currentAnswer === null) return;
    if (isLastStep) {
      onComplete({
        region: answers.region,
        householdSize: answers.householdSize,
        energyTariff: answers.energyTariff,
        primaryTransport: answers.primaryTransport,
        displayName: 'User',
        onboardingCompleted: true,
      });
    } else {
      setDirection(1);
      setStepIndex(i => i + 1);
    }
  }

  function back() {
    setDirection(-1);
    setStepIndex(i => i - 1);
  }

  return (
    <div className="onboarding-container">
      <div className="onboarding-bg" />
      {/* Electverse-style shimmer layer */}
      <div className="shimmer-layer" style={{ opacity: 0.5 }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ position: 'relative', zIndex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        {/* Logo */}
        <motion.div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.3rem',
            fontWeight: 800,
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '32px',
          }}
        >
          CarbonIQ
        </motion.div>

        {/* Step indicators */}
        <div className="onboarding-step-indicator">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`step-dot ${i === stepIndex ? 'active' : ''} ${i < stepIndex ? 'completed' : ''}`}
            />
          ))}
        </div>

        {/* Card */}
        <div className="glass-card-solid onboarding-card" style={{ overflow: 'hidden' }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step.key}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="onboarding-title">{step.title}</h2>
              <p className="onboarding-desc">{step.desc}</p>

              <div className="onboarding-options">
                {step.options.map((opt, idx) => (
                  <button
                    key={opt.value}
                    className={`onboarding-option stagger-${idx + 1} ${currentAnswer === opt.value ? 'selected' : ''}`}
                    onClick={() => selectOption(opt.value)}
                  >
                    <span className="onboarding-option-icon">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="onboarding-nav">
            {stepIndex > 0 ? (
              <button className="btn-secondary" onClick={back}>
                ← Back
              </button>
            ) : (
              <div />
            )}
            <button
              className="btn-primary"
              onClick={next}
              disabled={currentAnswer === null}
              style={{ opacity: currentAnswer === null ? 0.5 : 1 }}
            >
              {isLastStep ? '🚀 Start Tracking' : 'Next →'}
            </button>
          </div>
        </div>

        <p style={{
          marginTop: '24px',
          fontSize: '0.75rem',
          color: 'var(--text-dim)',
          textAlign: 'center',
        }}>
          Step {stepIndex + 1} of {STEPS.length}
        </p>
      </motion.div>
    </div>
  );
}

Onboarding.propTypes = {
  onComplete: PropTypes.func.isRequired,
};
