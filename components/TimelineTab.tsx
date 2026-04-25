import { useState } from 'react';
import { User, FinancialState, Milestone, MilestoneStatus, YearlyProjection, ZoomLevel } from '../types';
import { Timeline } from './Timeline';
import { ProjectionChart } from './ProjectionChart';
import { motion } from 'framer-motion';
import { Maximize2, ZoomIn, ZoomOut, Plus, Zap } from 'lucide-react';

interface TimelineTabProps {
  user: User;
  financialState: FinancialState;
  milestones: Milestone[];
  milestoneStatuses: MilestoneStatus[];
  projections: YearlyProjection[];
  zoomLevel: ZoomLevel;
  inflationEnabled: boolean;
  onZoomChange: (z: ZoomLevel) => void;
  onInflationToggle: (e: boolean) => void;
  onFinancialStateChange: (s: FinancialState) => void;
  onMilestoneMove: (id: string, age: number) => void;
  onMilestoneClick: (m: Milestone) => void;
  onAddMilestone: () => void;
}

export const TimelineTab: React.FC<TimelineTabProps> = ({
  user, financialState, milestones, milestoneStatuses, projections,
  zoomLevel, inflationEnabled, onZoomChange, onInflationToggle,
  onFinancialStateChange, onMilestoneMove, onMilestoneClick, onAddMilestone,
}) => {
  const ZOOM_OPTIONS: { key: ZoomLevel; icon: typeof Maximize2; label: string; desc: string }[] = [
    { key: 'full',       icon: Maximize2, label: 'Full Life',  desc: '20–80' },
    { key: 'decade',     icon: ZoomOut,   label: '10-Year',    desc: 'Medium' },
    { key: 'five-year',  icon: ZoomIn,    label: '5-Year',     desc: 'Zoomed' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Life Timeline</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Drag milestones to reposition them on the age axis. Click to edit details.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Zoom buttons */}
          <div style={{
            display: 'flex', gap: 2, background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)', padding: 3,
            border: '1px solid var(--border)',
          }}>
            {ZOOM_OPTIONS.map(z => {
              const Icon = z.icon;
              const isActive = zoomLevel === z.key;
              return (
                <motion.button
                  key={z.key}
                  id={`zoom-${z.key}`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onZoomChange(z.key)}
                  title={z.desc}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    padding: '5px 12px', borderRadius: 'var(--radius-sm)',
                    border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                    fontWeight: 500, fontSize: '0.75rem', transition: 'all 0.15s',
                    background: isActive ? 'var(--accent)' : 'transparent',
                    color: isActive ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  <Icon size={13} /> {z.label}
                </motion.button>
              );
            })}
          </div>

          {/* Inflation toggle */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => onInflationToggle(!inflationEnabled)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 'var(--radius-md)',
              border: `1px solid ${inflationEnabled ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`,
              background: inflationEnabled ? 'rgba(245,158,11,0.1)' : 'transparent',
              color: inflationEnabled ? '#F59E0B' : 'var(--text-muted)',
              cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              fontWeight: 500, fontSize: '0.75rem',
            }}
          >
            <Zap size={13} /> Inflation {inflationEnabled ? 'ON' : 'OFF'}
          </motion.button>

          <button className="btn btn-primary btn-sm" onClick={onAddMilestone}>
            <Plus size={13} /> Add Milestone
          </button>
        </div>
      </motion.div>

      {/* What-if savings rate bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="card"
        style={{ padding: '16px 22px', display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
          What-If Parameters
        </div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', flex: 1 }}>
          <div>
            <label className="form-label">Current Monthly Savings (₹)</label>
            <input
              id="fs-monthly-savings"
              type="number"
              className="form-input"
              value={financialState.monthlySavings}
              onChange={e => onFinancialStateChange({ ...financialState, monthlySavings: Number(e.target.value) })}
              step={1000}
              style={{ width: 140 }}
            />
          </div>
          <div>
            <label className="form-label">Return Rate (% / yr)</label>
            <input
              id="fs-interest-rate"
              type="number"
              className="form-input"
              value={financialState.interestRate}
              onChange={e => onFinancialStateChange({ ...financialState, interestRate: Number(e.target.value) })}
              step={0.5} min={1} max={30}
              style={{ width: 100 }}
            />
          </div>
          {inflationEnabled && (
            <div>
              <label className="form-label">Inflation Rate (% / yr)</label>
              <input
                id="fs-inflation-rate"
                type="number"
                className="form-input"
                value={financialState.inflationRate}
                onChange={e => onFinancialStateChange({ ...financialState, inflationRate: Number(e.target.value) })}
                step={0.5} min={1} max={15}
                style={{ width: 100 }}
              />
            </div>
          )}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: 200 }}>
          Adjusting savings triggers real-time chart recalculation across all milestones.
        </div>
      </motion.div>

      {/* Timeline */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15, duration: 0.4 }}
        layout
      >
        <Timeline
          startAge={financialState.startAge}
          endAge={financialState.endAge}
          currentAge={user.age}
          milestones={milestones}
          milestoneStatuses={milestoneStatuses}
          zoomLevel={zoomLevel}
          onMilestoneMove={onMilestoneMove}
          onMilestoneClick={onMilestoneClick}
        />
      </motion.div>

      {milestones.length === 0 && (
        <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          No milestones yet. Add one from the Milestone Planner tab.
        </div>
      )}

      {/* Projection chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="card"
        style={{ padding: '20px 22px' }}
      >
        <div className="section-header">
          <div>
            <div className="section-title">Compound Savings Projection</div>
            <div className="section-sub">Balance arc with milestone drawdown simulation</div>
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: '0.75rem', color: 'var(--text-muted)', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 24, height: 2, background: '#4F6EF7', display: 'inline-block', borderRadius: 2 }} /> Current
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 24, height: 2, background: '#22C55E', display: 'inline-block', borderRadius: 2, borderTop: '2px dashed #22C55E' }} /> What-If
            </span>
          </div>
        </div>
        <div style={{ height: 340 }}>
          <ProjectionChart
            projections={projections}
            milestones={milestones}
            currentAge={user.age}
            zoomLevel={zoomLevel}
            showWhatIf={true}
          />
        </div>
      </motion.div>
    </div>
  );
};
