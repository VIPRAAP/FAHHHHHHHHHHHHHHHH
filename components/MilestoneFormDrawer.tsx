import { useState, useEffect } from 'react';
import { Milestone, MilestoneCategory } from '../types';
import { CATEGORY_CONFIG, MILESTONE_TEMPLATES } from '../data/milestoneTemplates';
import { formatCurrency } from '../utils/financialCalculations';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, TrendingUp, Info } from 'lucide-react';

interface MilestoneFormDrawerProps {
  milestone: Milestone | null;  // null = new
  currentAge: number;
  endAge: number;
  onSave: (m: Milestone) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  existingMilestones?: Milestone[];
}

const CATEGORIES = Object.entries(CATEGORY_CONFIG) as [MilestoneCategory, typeof CATEGORY_CONFIG[MilestoneCategory]][];

export const MilestoneFormDrawer: React.FC<MilestoneFormDrawerProps> = ({
  milestone, currentAge, endAge, onSave, onDelete, onClose, existingMilestones,
}) => {
  const [form, setForm] = useState<Milestone>(
    milestone ?? {
      id: Date.now().toString(),
      label: '',
      age: Math.min(currentAge + 5, endAge),
      cost: 1000000,
      category: 'other',
      notes: '',
    }
  );

  useEffect(() => {
    if (milestone) setForm(milestone);
  }, [milestone]);

  const yearsAway = form.age - currentAge;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.label.trim()) onSave(form);
  };

  const applyTemplate = (idx: number) => {
    const t = MILESTONE_TEMPLATES[idx];
    setForm(prev => ({
      ...prev,
      label: t.label,
      category: t.category,
      age: Math.max(currentAge, t.defaultAge),
      cost: t.estimatedCost,
    }));
  };

  return (
    <AnimatePresence>
      <div className="drawer-overlay" onClick={onClose} />
      <motion.div
        className="drawer animate-slide-right"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.28 }}
      >
        {/* Drawer header */}
        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.0625rem' }}>
              {milestone?.label ? 'Edit Milestone' : 'Add Milestone'}
            </h3>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {milestone ? `Currently at age ${milestone.age}` : 'Define a new financial goal'}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 6, borderRadius: 'var(--radius-sm)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <form id="milestone-form" onSubmit={handleSubmit} style={{ display: 'contents' }}>
            {/* Quick templates */}
            {!milestone && (
              <div>
                <div className="form-label" style={{ marginBottom: 10 }}>Quick templates</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {MILESTONE_TEMPLATES.slice(0, 8).map((t, i) => {
                    const cfg = CATEGORY_CONFIG[t.category];
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => applyTemplate(i)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-light)',
                          background: cfg.color, color: cfg.textColor,
                          cursor: 'pointer', fontSize: '0.75rem', fontWeight: 500,
                          fontFamily: 'Inter, sans-serif',
                          transition: 'border-color 0.1s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.borderColor = cfg.borderColor)}
                        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-light)')}
                      >
                        {cfg.icon} {t.label.split(' ').slice(0, 3).join(' ')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Milestone Name */}
            <div>
              <label className="form-label">Milestone Name *</label>
              <input
                id="ms-label"
                type="text"
                className="form-input"
                value={form.label}
                onChange={e => setForm({ ...form, label: e.target.value })}
                placeholder="Buy apartment in Pune"
                required
                autoFocus={!milestone}
              />
            </div>

            {/* Category */}
            <div>
              <label className="form-label">Category</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
                {CATEGORIES.map(([key, cfg]) => (
                  <motion.button
                    key={key}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setForm({ ...form, category: key })}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      gap: 4, padding: '10px 6px',
                      borderRadius: 'var(--radius-md)',
                      border: `2px solid ${form.category === key ? cfg.borderColor : 'var(--border)'}`,
                      background: form.category === key ? cfg.color : 'transparent',
                      cursor: 'pointer', transition: 'all 0.15s',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    <span style={{ fontSize: '1.1rem' }}>{cfg.icon}</span>
                    <span style={{ fontSize: '0.625rem', fontWeight: 600, color: form.category === key ? cfg.textColor : 'var(--text-muted)', textAlign: 'center', lineHeight: 1.2 }}>
                      {cfg.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Age + Cost row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label className="form-label">Target Age</label>
                <input
                  id="ms-age"
                  type="number"
                  className="form-input"
                  value={form.age}
                  min={currentAge}
                  max={endAge}
                  onChange={e => setForm({ ...form, age: Number(e.target.value) })}
                  required
                />
                <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {yearsAway > 0 ? `${yearsAway} year${yearsAway > 1 ? 's' : ''} from now` : 'This year'}
                </div>
              </div>
              <div>
                <label className="form-label">Estimated Cost (₹)</label>
                <input
                  id="ms-cost"
                  type="number"
                  className="form-input"
                  value={form.cost}
                  min={0}
                  step={50000}
                  onChange={e => setForm({ ...form, cost: Number(e.target.value) })}
                  required
                />
                <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {formatCurrency(form.cost)}
                </div>
              </div>
            </div>

            {/* Preset costs */}
            <div>
              <div className="form-label" style={{ marginBottom: 7 }}>Quick cost presets</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[500000, 1000000, 2000000, 5000000, 10000000].map(v => (
                  <button
                    key={v}
                    type="button"
                    className={`btn btn-ghost btn-sm`}
                    style={{ borderColor: form.cost === v ? 'var(--accent)' : 'var(--border)', color: form.cost === v ? 'var(--accent)' : 'var(--text-muted)' }}
                    onClick={() => setForm({ ...form, cost: v })}
                  >
                    {formatCurrency(v)}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="form-label">Notes (optional)</label>
              <textarea
                id="ms-notes"
                className="form-input"
                value={form.notes ?? ''}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Add any context, links, or research..."
                rows={3}
                style={{ resize: 'vertical', minHeight: 72 }}
              />
            </div>

            {/* Info box */}
            <div style={{
              background: 'var(--accent-subtle)',
              border: '1px solid rgba(79,110,247,0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              display: 'flex', gap: 8,
            }}>
              <Info size={13} color="var(--accent)" style={{ marginTop: 1, flexShrink: 0 }} />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                The projection engine accounts for this milestone as a capital drawdown at age {form.age}, reducing the compounding base for all subsequent goals.
              </div>
            </div>
          </form>
        </div>

        {/* Drawer footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border)',
          display: 'flex', gap: 10, flexShrink: 0,
        }}>
          {milestone && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => { onDelete(milestone.id); onClose(); }}
            >
              <Trash2 size={13} /> Delete
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button type="submit" form="milestone-form" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
            <TrendingUp size={13} /> {milestone?.label ? 'Save Changes' : 'Add Milestone'}
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
