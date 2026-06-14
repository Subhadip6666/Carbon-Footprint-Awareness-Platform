import { useState, useMemo, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { motion, AnimatePresence } from 'framer-motion';
import {
  calculateFootprint,
  getWeeklyTrend,
  CATEGORY_META,
  REGION_META,
} from '../utils/calculator';
import { BreakdownPieChart, WeeklyTrendChart, CategoryBars } from './FootprintChart';
import RecommendationsPanel from './RecommendationsPanel';
import ActivityLogger from './ActivityLogger';
import AIOrb from './AIOrb';
import StarField from './StarField';
import FootprintGauge from './FootprintGauge';
import CountUp from './CountUp';

export default function Dashboard({
  profile,
  activities,
  recommendationStatuses,
  onLogActivity,
  onAdoptRecommendation,
  onDismissRecommendation,
  onDeleteActivity,
}) {
  const [showLogger, setShowLogger] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const dashRef = useRef(null);
  useScrollReveal(dashRef);

  // Calculate footprint
  const footprint = useMemo(
    () => calculateFootprint(activities, profile),
    [activities, profile]
  );

  // Weekly trend
  const weeklyData = useMemo(
    () => getWeeklyTrend(activities, profile),
    [activities, profile]
  );

  // Recent activities (paginated)
  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities]);

  const totalPages = Math.ceil(sortedActivities.length / itemsPerPage) || 1;
  const paginatedActivities = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedActivities.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedActivities, currentPage, itemsPerPage]);

  const regionInfo = REGION_META[profile.region] || { label: profile.region, flag: '🌍' };

  // Footprint context for AI
  const aiContext = useMemo(() => ({
    total: footprint.total,
    breakdown: footprint.breakdown,
    perCapita: footprint.perCapita,
    region: profile.region,
    householdSize: profile.householdSize,
    energyTariff: profile.energyTariff,
    activityCount: activities.length,
  }), [footprint, profile, activities]);

  return (
    <div className="dashboard" id="main-content" tabIndex="-1" ref={dashRef}>
      <StarField count={100} />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <motion.header
          className="dashboard-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="dashboard-logo">CarbonIQ</div>
          <div className="dashboard-user-info">
            <span className="tag tag-green dashboard-region-tag">
              {regionInfo.flag} {regionInfo.label}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              👥 {profile.householdSize} person{profile.householdSize > 1 ? 's' : ''}
            </span>
          </div>
        </motion.header>

        {/* Hero metric */}
        <motion.div
          className="hero-metric anim-scaleIn"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero-metric-label">Your Carbon Footprint</div>
          
          <div style={{ padding: '24px 0' }}>
            <FootprintGauge totalFootprint={footprint.total} max={5000} />
          </div>

          <div className="hero-metric-period">
            <CountUp value={footprint.perCapita} decimals={1} /> kg per capita · <CountUp value={activities.length} decimals={0} /> activities logged
          </div>

          {/* Scope breakdown */}
          {footprint.total > 0 && (
            <div className="scope-breakdown" style={{ justifyContent: 'center', marginTop: '12px', fontFamily: 'var(--font-data)' }}>
              <div className="scope-item">
                <span className="scope-dot" style={{ background: '#00FF88' }} />
                Scope 1: <CountUp value={footprint.byScope[1] || 0} decimals={1} /> kg
              </div>
              <div className="scope-item">
                <span className="scope-dot" style={{ background: '#00F5FF' }} />
                Scope 2: <CountUp value={footprint.byScope[2] || 0} decimals={1} /> kg
              </div>
              <div className="scope-item">
                <span className="scope-dot" style={{ background: '#7C3AED' }} />
                Scope 3: <CountUp value={footprint.byScope[3] || 0} decimals={1} /> kg
              </div>
            </div>
          )}
        </motion.div>

        {/* Quick actions */}
        <motion.div
          className="quick-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ justifyContent: 'center' }}
        >
          <button
            className="btn-primary quick-action-btn"
            onClick={() => setShowLogger(true)}
          >
            ➕ Log Activity
          </button>
        </motion.div>

        {/* Main grid */}
        <div className="dashboard-grid">
          {/* Category breakdown */}
          <motion.div
            className="glass-card glass-card-lift dashboard-panel anim-slideRight delay-100"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="panel-header">
              <span className="panel-title">
                <span className="panel-title-icon">📊</span>
                Category Breakdown
              </span>
            </div>
            <BreakdownPieChart breakdown={footprint.breakdown} />
            <CategoryBars breakdown={footprint.breakdown} total={footprint.total} />
          </motion.div>

          {/* Weekly trend */}
          <motion.div
            className="glass-card glass-card-lift dashboard-panel anim-slideLeft delay-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="panel-header">
              <span className="panel-title">
                <span className="panel-title-icon">📈</span>
                7-Day Trend
              </span>
            </div>
            <WeeklyTrendChart weeklyData={weeklyData} />
          </motion.div>
        </div>

        {/* Bottom section: Recommendations + Recent Activities */}
        <div className="dashboard-grid">
          {/* Recommendations */}
          <motion.div
            className="glass-card glass-card-lift dashboard-panel anim-fadeUp delay-300"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="panel-header">
              <span className="panel-title">
                <span className="panel-title-icon">🎯</span>
                Top Recommendations
              </span>
            </div>
            <RecommendationsPanel
              breakdown={footprint.breakdown}
              profile={profile}
              statuses={recommendationStatuses}
              onAdopt={onAdoptRecommendation}
              onDismiss={onDismissRecommendation}
            />
          </motion.div>

          {/* Recent activities */}
          <motion.div
            className="glass-card glass-card-lift dashboard-panel anim-fadeUp delay-400"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="panel-header">
              <span className="panel-title">
                <span className="panel-title-icon">📋</span>
                Recent Activities
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {activities.length} total
              </span>
            </div>

            {paginatedActivities.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🌿</div>
                <p className="empty-state-text">
                  No activities logged yet. Click "Log Activity" to get started!
                </p>
              </div>
            ) : (
              <div className="activities-list">
                {paginatedActivities.map((act) => {
                  const meta = CATEGORY_META[act.category];
                  return (
                    <motion.div
                      key={act.id}
                      className="activity-item"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      layout
                    >
                      <div
                        className="activity-icon-wrapper"
                        style={{ background: `${meta?.color}20` }}
                      >
                        {meta?.icon || '📦'}
                      </div>
                      <div className="activity-details">
                        <div className="activity-name">{act.label}</div>
                        <div className="activity-meta">
                          {act.quantity} {act.unit} · {new Date(act.activityDate).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      <div className="activity-co2">
                        {act.co2eKg.toFixed(1)}
                        <span className="activity-co2-unit"> kg</span>
                      </div>
                      <button
                        className="btn-ghost"
                        style={{ padding: '4px 8px', fontSize: '0.8rem', color: 'var(--text-dim)' }}
                        onClick={() => onDeleteActivity(act.id)}
                        title="Delete activity"
                        aria-label={`Delete activity: ${act.label}`}
                      >
                        🗑️
                      </button>
                    </motion.div>
                  );
                })}
                
                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                    <button 
                      className="btn-ghost" 
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      style={{ padding: '4px 12px' }}
                    >
                      ← Previous
                    </button>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Page {currentPage} of {totalPages}
                    </span>
                    <button 
                      className="btn-ghost" 
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      style={{ padding: '4px 12px' }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Activity Logger Modal */}
      <AnimatePresence>
        {showLogger && (
          <ActivityLogger
            profile={profile}
            onSave={(activity) => {
              onLogActivity(activity);
              setShowLogger(false);
            }}
            onClose={() => setShowLogger(false)}
          />
        )}
      </AnimatePresence>

      {/* AI Orb */}
      <AIOrb footprintContext={aiContext} />
    </div>
  );
}

Dashboard.propTypes = {
  profile: PropTypes.shape({
    region: PropTypes.string,
    householdSize: PropTypes.number,
    energyTariff: PropTypes.string,
  }).isRequired,
  activities: PropTypes.arrayOf(PropTypes.object).isRequired,
  recommendationStatuses: PropTypes.object.isRequired,
  onLogActivity: PropTypes.func.isRequired,
  onAdoptRecommendation: PropTypes.func.isRequired,
  onDismissRecommendation: PropTypes.func.isRequired,
  onDeleteActivity: PropTypes.func.isRequired,
};
