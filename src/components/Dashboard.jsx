import { useState, useMemo, useRef } from 'react';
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

const ITEMS_PER_PAGE = 10;
const MAX_FOOTPRINT_GAUGE = 5000;

function DashboardHeader({ profile, regionInfo }) {
  return (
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
  );
}

DashboardHeader.propTypes = {
  profile: PropTypes.object.isRequired,
  regionInfo: PropTypes.object.isRequired,
};

function HeroMetric({ footprint, activityCount, topCategory }) {
  return (
    <motion.div
      className="hero-metric anim-scaleIn"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="hero-metric-label">Your Carbon Footprint</div>
      
      <div style={{ padding: '24px 0' }}>
        <FootprintGauge totalFootprint={footprint.total} max={MAX_FOOTPRINT_GAUGE} />
      </div>

      <div className="hero-metric-period">
        <CountUp value={footprint.perCapita} decimals={1} /> kg per capita · <CountUp value={activityCount} decimals={0} /> activities logged
      </div>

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

      {topCategory && topCategory[1] > 0 && (
        <div
          className="biggest-impact-line"
          style={{
            textAlign: 'center',
            marginTop: '16px',
            fontSize: '1.1rem',
            fontWeight: 700,
            color: '#00F5FF',
            textShadow: '0 0 12px rgba(0, 245, 255, 0.35)',
            fontFamily: 'var(--font-display)',
            letterSpacing: '0.02em',
          }}
        >
          Your biggest impact: {CATEGORY_META[topCategory[0]]?.label || topCategory[0]}
          <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.85rem', marginLeft: '8px' }}>
            ({Math.round((topCategory[1] / footprint.total) * 100)}% of total)
          </span>
        </div>
      )}
    </motion.div>
  );
}

HeroMetric.propTypes = {
  footprint: PropTypes.object.isRequired,
  activityCount: PropTypes.number.isRequired,
  topCategory: PropTypes.array,
};

function QuickActions({ onLogActivity }) {
  return (
    <motion.div
      className="quick-actions"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      style={{ justifyContent: 'center' }}
    >
      <button
        className="btn-primary quick-action-btn"
        onClick={onLogActivity}
      >
        ➕ Log Activity
      </button>
    </motion.div>
  );
}

QuickActions.propTypes = {
  onLogActivity: PropTypes.func.isRequired,
};

function RecentActivitiesList({ paginatedActivities, onDeleteActivity, totalPages, currentPage, setCurrentPage, totalCount }) {
  return (
    <>
      <div className="panel-header">
        <span className="panel-title">
          <span className="panel-title-icon">📋</span>
          Recent Activities
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {totalCount} total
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
    </>
  );
}

RecentActivitiesList.propTypes = {
  paginatedActivities: PropTypes.array.isRequired,
  onDeleteActivity: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  currentPage: PropTypes.number.isRequired,
  setCurrentPage: PropTypes.func.isRequired,
  totalCount: PropTypes.number.isRequired,
};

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
  const dashRef = useRef(null);
  useScrollReveal(dashRef);

  const footprint = useMemo(
    () => calculateFootprint(activities, profile),
    [activities, profile]
  );

  const weeklyData = useMemo(
    () => getWeeklyTrend(activities, profile),
    [activities, profile]
  );

  const topCategory = useMemo(() => {
    if (!footprint.breakdown || footprint.total === 0) return null;
    return Object.entries(footprint.breakdown).sort((a, b) => b[1] - a[1])[0];
  }, [footprint]);

  const sortedActivities = useMemo(() => {
    return [...activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities]);

  const totalPages = Math.ceil(sortedActivities.length / ITEMS_PER_PAGE) || 1;
  const paginatedActivities = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedActivities.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedActivities, currentPage]);

  const regionInfo = REGION_META[profile.region] || { label: profile.region, flag: '🌍' };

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
        <DashboardHeader profile={profile} regionInfo={regionInfo} />

        <HeroMetric 
          footprint={footprint} 
          activityCount={activities.length} 
          topCategory={topCategory} 
        />

        <QuickActions onLogActivity={() => setShowLogger(true)} />

        <div className="dashboard-grid">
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

        <div className="dashboard-grid">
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

          <motion.div
            className="glass-card glass-card-lift dashboard-panel anim-fadeUp delay-400"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <RecentActivitiesList 
              paginatedActivities={paginatedActivities}
              onDeleteActivity={onDeleteActivity}
              totalPages={totalPages}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalCount={activities.length}
            />
          </motion.div>
        </div>
      </div>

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
