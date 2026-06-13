import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import SplashScreen from './components/SplashScreen';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import {
  getProfile, saveProfile,
  getActivities, saveActivity, deleteActivity,
  getRecommendationStatuses, setRecommendationStatus,
  isOnboarded, markOnboarded,
} from './utils/storage';

const VIEWS = {
  SPLASH: 'splash',
  ONBOARDING: 'onboarding',
  DASHBOARD: 'dashboard',
};

export default function App() {
  const [view, setView] = useState(VIEWS.SPLASH);
  const [profile, setProfile] = useState(null);
  const [activities, setActivities] = useState([]);
  const [recStatuses, setRecStatuses] = useState({});

  // Initialise from localStorage
  useEffect(() => {
    const storedProfile = getProfile();
    const storedActivities = getActivities();
    const storedStatuses = getRecommendationStatuses();

    setActivities(storedActivities);
    setRecStatuses(storedStatuses);

    if (storedProfile && isOnboarded()) {
      setProfile(storedProfile);
      // Skip splash if returning user — go straight to dashboard
      setView(VIEWS.DASHBOARD);
    }
  }, []);

  // Splash → Onboarding
  const handleEnter = useCallback(() => {
    const storedProfile = getProfile();
    if (storedProfile && isOnboarded()) {
      setView(VIEWS.DASHBOARD);
    } else {
      setView(VIEWS.ONBOARDING);
    }
  }, []);

  // Onboarding complete
  const handleOnboardingComplete = useCallback((profileData) => {
    setProfile(profileData);
    saveProfile(profileData);
    markOnboarded();
    setView(VIEWS.DASHBOARD);
  }, []);

  // Log activity
  const handleLogActivity = useCallback((activity) => {
    const updated = saveActivity(activity);
    setActivities(updated);
  }, []);

  // Delete activity
  const handleDeleteActivity = useCallback((id) => {
    const updated = deleteActivity(id);
    setActivities(updated);
  }, []);

  // Adopt recommendation
  const handleAdoptRecommendation = useCallback((id) => {
    const updated = setRecommendationStatus(id, 'adopted');
    setRecStatuses({ ...updated });
  }, []);

  // Dismiss recommendation
  const handleDismissRecommendation = useCallback((id) => {
    const updated = setRecommendationStatus(id, 'dismissed');
    setRecStatuses({ ...updated });
  }, []);

  return (
    <AnimatePresence mode="wait">
      {view === VIEWS.SPLASH && (
        <SplashScreen key="splash" onEnter={handleEnter} />
      )}

      {view === VIEWS.ONBOARDING && (
        <Onboarding key="onboarding" onComplete={handleOnboardingComplete} />
      )}

      {view === VIEWS.DASHBOARD && profile && (
        <Dashboard
          key="dashboard"
          profile={profile}
          activities={activities}
          recommendationStatuses={recStatuses}
          onLogActivity={handleLogActivity}
          onDeleteActivity={handleDeleteActivity}
          onAdoptRecommendation={handleAdoptRecommendation}
          onDismissRecommendation={handleDismissRecommendation}
        />
      )}
    </AnimatePresence>
  );
}
