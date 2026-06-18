import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  XAxis, YAxis, CartesianGrid, Area, AreaChart,
} from 'recharts';
import { CATEGORY_META } from '../utils/calculator';

const COLORS = {
  transport: '#3b82f6',
  energy: '#f59e0b',
  food: '#ef4444',
  shopping: '#8b5cf6',
};

const CHART_HEIGHT = 220;
const PIE_INNER_RADIUS = 55;
const PIE_OUTER_RADIUS = 85;
const PIE_PADDING_ANGLE = 3;

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0];
  return (
    <div style={{
      background: 'rgba(10, 26, 16, 0.95)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      borderRadius: '8px',
      padding: '8px 14px',
      fontSize: '0.82rem',
      backdropFilter: 'blur(12px)',
    }}>
      <p style={{ color: '#a7c4b5', marginBottom: '2px' }}>
        {data.name || data.payload?.label || data.payload?.date}
      </p>
      <p style={{ color: 'var(--cyan-main)', fontWeight: 700 }}>
        {Number(data.value).toFixed(2)} kg CO₂e
      </p>
    </div>
  );
}

CustomTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      value: PropTypes.number,
      color: PropTypes.string
    })
  ),
  label: PropTypes.string
};

export function BreakdownPieChart({ breakdown }) {
  const data = useMemo(() => {
    return Object.entries(breakdown)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({
        name: CATEGORY_META[key]?.label || key,
        value: Math.round(value * 100) / 100,
        color: COLORS[key] || '#6b7280',
        icon: CATEGORY_META[key]?.icon || '📦',
      }));
  }, [breakdown]);

  if (data.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <p className="empty-state-text">Log activities to see your breakdown</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={PIE_INNER_RADIUS}
            outerRadius={PIE_OUTER_RADIUS}
            paddingAngle={PIE_PADDING_ANGLE}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '16px',
        flexWrap: 'wrap',
        marginTop: '8px',
      }}>
        {data.map(d => (
          <div key={d.name} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: d.color,
              display: 'inline-block',
            }} />
            {d.icon} {d.name}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

BreakdownPieChart.propTypes = {
  breakdown: PropTypes.objectOf(PropTypes.number).isRequired,
};

export function WeeklyTrendChart({ weeklyData }) {
  if (!weeklyData || weeklyData.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📈</div>
        <p className="empty-state-text">Log activities over multiple days to see trends</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="glowGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00F5FF" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00F5FF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(0, 245, 255, 0.08)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: '#6b8f7d', fontSize: 12 }}
            axisLine={{ stroke: 'rgba(34, 197, 94, 0.1)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6b8f7d', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#00F5FF"
            strokeWidth={2.5}
            fill="url(#glowGradient)"
            dot={{ r: 4, fill: '#00F5FF', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#00F5FF', stroke: '#020817', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

WeeklyTrendChart.propTypes = {
  weeklyData: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string,
      label: PropTypes.string,
      total: PropTypes.number,
    })
  ),
};

export function CategoryBars({ breakdown, total }) {
  const categories = Object.entries(breakdown).filter(([, v]) => v > 0);

  if (categories.length === 0) return null;

  return (
    <div className="category-bars">
      {categories.map(([key, value]) => {
        const pct = total > 0 ? (value / total) * 100 : 0;
        const meta = CATEGORY_META[key];
        return (
          <div key={key} className="category-bar-row">
            <div className="category-bar-info">
              <span className="category-bar-label">
                {meta?.icon} {meta?.label || key}
              </span>
              <span className="category-bar-value">
                {value.toFixed(1)} kg
              </span>
            </div>
            <div className="category-bar-track">
              <motion.div
                className="category-bar-fill"
                style={{ background: COLORS[key] || '#6b7280' }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

CategoryBars.propTypes = {
  breakdown: PropTypes.objectOf(PropTypes.number).isRequired,
  total: PropTypes.number.isRequired,
};
