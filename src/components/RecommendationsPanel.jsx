import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import recommendationData from '../../shared/data/recommendation_templates.json';
import { CATEGORY_META } from '../utils/calculator';

const templates = recommendationData.templates;

/**
 * Generate personalised recommendations based on user's footprint breakdown.
 */
function generateRecommendations(breakdown, profile, statuses) {
  if (!breakdown) return { recommendations: [], topCategory: null };

  // Sort categories by emissions (descending)
  const sortedCategories = Object.entries(breakdown)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([k]) => k);

  const topCategory = sortedCategories.length > 0 ? sortedCategories[0] : null;

  // Get relevant templates, prioritising highest-emission categories heavily
  const scored = templates.map(t => {
    const status = statuses[t.id];
    // Skip dismissed recommendations (within 90 days)
    if (status?.status === 'dismissed') {
      const dismissedAt = new Date(status.timestamp);
      const daysSince = (Date.now() - dismissedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSince < 90) return null;
    }
    // Skip adopted
    if (status?.status === 'adopted') return null;

    const categoryRank = sortedCategories.indexOf(t.category);
    // If it's the top category, make relevance drastically lower (better score)
    let relevance = 10;
    if (categoryRank === 0) relevance = 0;
    else if (categoryRank > 0) relevance = categoryRank;

    const savingScore = t.estimated_saving_kg_annual || 100;

    return {
      ...t,
      score: relevance * 10000 - savingScore, // Heavily prioritize top categories
      status: status?.status || 'pending',
    };
  }).filter(Boolean);

  // Sort by score (lower = more relevant) and take top 5
  scored.sort((a, b) => a.score - b.score);
  return { recommendations: scored.slice(0, 5), topCategory };
}

const DIFFICULTY_LABELS = {
  easy: { label: 'Easy', className: 'tag tag-green difficulty-easy' },
  medium: { label: 'Medium', className: 'tag tag-amber difficulty-medium' },
  hard: { label: 'Hard', className: 'tag tag-red difficulty-hard' },
};

export default function RecommendationsPanel({ breakdown, profile, statuses, onAdopt, onDismiss }) {
  const { recommendations, topCategory } = useMemo(
    () => generateRecommendations(breakdown, profile, statuses || {}),
    [breakdown, profile, statuses]
  );

  if (recommendations.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🎯</div>
        <p className="empty-state-text">
          Log some activities to get personalised recommendations
        </p>
      </div>
    );
  }

  return (
    <div className="recommendations-container">
      {topCategory && (
        <div style={{ marginBottom: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          ⭐ Ranked by your highest emissions ({CATEGORY_META[topCategory]?.label})
        </div>
      )}
      <div className="recommendations-list">
        <AnimatePresence mode="popLayout">
          {recommendations.map((rec, i) => {
            const difficulty = DIFFICULTY_LABELS[rec.difficulty] || DIFFICULTY_LABELS.medium;
            const savingText = rec.estimated_saving_kg_annual
              ? `~${rec.estimated_saving_kg_annual} kg CO₂e/year`
              : rec.estimated_saving_pct
                ? `~${Math.round(rec.estimated_saving_pct * 100)}% reduction`
                : '';

            return (
              <motion.div
                key={rec.id}
                className="glass-card recommendation-card"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                layout
              >
                <div className="recommendation-icon">
                  {rec.icon}
                </div>
                <div className="recommendation-content">
                  <div className="recommendation-action">{rec.action}</div>
                  <p className="recommendation-desc">{rec.description}</p>
                  <div className="recommendation-meta">
                    {savingText && (
                      <span className="recommendation-saving">🌿 {savingText}</span>
                    )}
                    <span className={difficulty.className}>
                      {difficulty.label}
                    </span>
                    <span className="tag tag-blue" style={{ fontSize: '0.7rem' }}>
                      {CATEGORY_META[rec.category]?.icon} {CATEGORY_META[rec.category]?.label}
                    </span>
                    <div className="recommendation-actions">
                      <button
                        className="rec-btn rec-btn-adopt"
                        onClick={() => onAdopt(rec.id)}
                      >
                        ✓ Adopt
                      </button>
                      <button
                        className="rec-btn rec-btn-dismiss"
                        onClick={() => onDismiss(rec.id)}
                        aria-label={`Dismiss recommendation: ${rec.action}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

RecommendationsPanel.propTypes = {
  breakdown: PropTypes.objectOf(PropTypes.number).isRequired,
  profile: PropTypes.object,
  statuses: PropTypes.object,
  onAdopt: PropTypes.func.isRequired,
  onDismiss: PropTypes.func.isRequired,
};
