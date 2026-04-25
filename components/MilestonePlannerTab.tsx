import { useState } from 'react';
import { User, FinancialState, Milestone, MilestoneStatus } from '../types';
import { CATEGORY_CONFIG, MILESTONE_TEMPLATES } from '../data/milestoneTemplates';
import { formatCurrency, calculateRequiredMonthlySavings } from '../utils/financialCalculations';
import { MilestoneFormDrawer } from './MilestoneFormDrawer';
import { motion } from 'framer-motion';
import { Plus, Library, Edit2, Trash2, AlertTriangle, CheckCircle, ArrowUpDown } from 'lucide-react';

interface MilestonePlannerTabProps {
  user: User;
  financialState: FinancialState;
  milestones: Milestone[];
  milestoneStatuses: MilestoneStatus[];
  inflationEnabled: boolean;
  onMilestoneSave: (m: Milestone) => void;
  onMilestoneDelete: (id: string) => void;
  onMilestonesChange: (ms: Milestone[]) => void;
}

type SortKey = 'age' | 'cost' | 'label' | 'status';

export const MilestonePlannerTab: React.FC<MilestonePlannerTabProps> = ({
  user, financialState, milestones, milestoneStatuses, inflationEnabled,
  onMilestoneSave, onMilestoneDelete, onMilestonesChange,
}) => {
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null | 'new'>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('age');
  const [sortAsc, setSortAsc] = useState(true);

  const getStatus = (id: string) => milestoneStatuses.find(s => s.milestoneId === id);

  const sortedMilestones = [...milestones].sort((a, b) => {
    let av: any, bv: any;
    if (sortKey === 'age') { av = a.age; bv = b.age; }
    else if (sortKey === 'cost') { av = a.cost; bv = b.cost; }
    else if (sortKey === 'label') { av = a.label; bv = b.label; }
    else {
      av = getStatus(a.id)?.status ?? 'z';
      bv = getStatus(b.id)?.status ?? 'z';
    }
    const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
    return sortAsc ? cmp : -cmp;
  });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const handleSave = (m: Milestone) => {
    onMilestoneSave(m);
    setEditingMilestone(null);
  };

  const handleDelete = (id: string) => {
    onMilestoneDelete(id);
    setEditingMilestone(null);
  };

  const addFromTemplate = (t: typeof MILESTONE_TEMPLATES[0]) => {
    const m: Milestone = {
      id: Date.now().toString(),
      label: t.label,
      age: Math.max(user.age, t.defaultAge),
      cost: t.estimatedCost,
      category: t.category,
    };
    onMilestoneSave(m);
    setShowTemplates(false);
  };

  const onTrackCount = milestoneStatuses.filter(s => s.status === 'on-track').length;
  const atRiskCount  = milestoneStatuses.filter(s => s.status === 'at-risk').length;
  const totalCost    = milestones.reduce((s, m) => s + m.cost, 0);

  const ThBtn = ({ k, label }: { k: SortKey; label: string }) => (
    <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort(k)}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {label}
        <ArrowUpDown size={10} color={sortKey === k ? 'var(--accent)' : 'var(--text-muted)'} />
      </span>
    </th>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Milestone Planner</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Define your life goals, assign target ages &amp; costs, and track feasibility.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowTemplates(!showTemplates)}>
            <Library size={13} /> Templates
          </button>
          <button id="add-milestone-btn" className="btn btn-primary btn-sm" onClick={() => setEditingMilestone('new')}>
            <Plus size={13} /> Add Milestone
          </button>
        </div>
      </motion.div>

      {/* Summary strip */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}
      >
        {[
          { label: 'Total Milestones', value: milestones.length, color: 'var(--text-primary)' },
          { label: 'On Track', value: onTrackCount, color: 'var(--success)' },
          { label: 'At Risk', value: atRiskCount, color: 'var(--warning)' },
          { label: 'Total Planned Cost', value: formatCurrency(totalCost), color: 'var(--text-primary)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '12px 18px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 140 }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{s.label}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </motion.div>

      {/* Template library expansion */}
      {showTemplates && (
        <motion.div
          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
          className="card" style={{ overflow: 'hidden' }}
        >
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
            Milestone Templates — click to add
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, padding: 0, background: 'var(--border)' }}>
            {MILESTONE_TEMPLATES.map((t, i) => {
              const cfg = CATEGORY_CONFIG[t.category];
              return (
                <motion.button
                  key={i}
                  whileHover={{ background: 'var(--bg-elevated)' }}
                  onClick={() => addFromTemplate(t)}
                  style={{
                    display: 'flex', gap: 12, padding: '14px 18px', alignItems: 'flex-start',
                    background: 'var(--bg-surface)', cursor: 'pointer', border: 'none',
                    textAlign: 'left', fontFamily: 'Inter, sans-serif',
                  }}
                >
                  <div style={{ fontSize: '1.375rem', flexShrink: 0 }}>{cfg.icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-primary)', marginBottom: 2 }}>{t.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 5, lineHeight: 1.4 }}>{t.description}</div>
                    <div style={{ fontSize: '0.6875rem', color: cfg.textColor, fontWeight: 600 }}>
                      {formatCurrency(t.estimatedCost)} · Age {t.defaultAge}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Milestones table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="card" style={{ overflow: 'hidden' }}
      >
        {milestones.length === 0 ? (
          <div style={{ padding: '56px 24px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: 12 }}>🎯</div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>No milestones yet</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20 }}>
              Add your first financial goal to start building your life plan.
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setShowTemplates(true)}>Browse Templates</button>
              <button className="btn btn-primary" onClick={() => setEditingMilestone('new')}>
                <Plus size={14} /> Add Milestone
              </button>
            </div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ minWidth: 740 }}>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <ThBtn k="label" label="Milestone" />
                  <th>Category</th>
                  <ThBtn k="age" label="Target Age" />
                  <ThBtn k="cost" label="Cost" />
                  <th>Req. Savings/mo</th>
                  <ThBtn k="status" label="Status" />
                  <th style={{ width: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedMilestones.map((m, idx) => {
                  const st = getStatus(m.id);
                  const cfg = CATEGORY_CONFIG[m.category];
                  const reqSavings = calculateRequiredMonthlySavings(
                    m, user.age, financialState.initialAmount,
                    financialState.interestRate,
                    milestones.filter(x => x.id !== m.id && x.age < m.age)
                  );

                  return (
                    <motion.tr
                      key={m.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.03 }}
                    >
                      <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                          {m.label || '(Unnamed)'}
                        </div>
                        {m.notes && (
                          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', lineHeight: 1.4 }} className="line-clamp-2">
                            {m.notes}
                          </div>
                        )}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 8px', borderRadius: 'var(--radius-sm)',
                          background: cfg.color, color: cfg.textColor,
                          fontWeight: 600, fontSize: '0.6875rem',
                          border: `1px solid ${cfg.borderColor}40`,
                        }}>
                          {cfg.icon} {cfg.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Age {m.age}</div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                          {m.age - user.age > 0 ? `${m.age - user.age}y away` : 'This year'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(m.cost)}</div>
                        {inflationEnabled && (
                          <div style={{ fontSize: '0.6875rem', color: 'var(--warning)' }}>
                            ≈{formatCurrency(m.cost * Math.pow(1 + financialState.inflationRate / 100, m.age - user.age))} inflated
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--accent)', fontSize: '0.875rem' }}>
                          ₹{reqSavings.toLocaleString('en-IN')}/mo
                        </div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>required</div>
                      </td>
                      <td>
                        {!st ? (
                          <span className="badge" style={{ background: 'var(--bg-base)', color: 'var(--text-muted)' }}>—</span>
                        ) : st.status === 'on-track' ? (
                          <div>
                            <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: 4, width: 'fit-content' }}>
                              <CheckCircle size={10} /> On Track
                            </span>
                            <div style={{ fontSize: '0.6875rem', color: 'var(--success)', marginTop: 3 }}>
                              +{formatCurrency(st.surplus ?? 0)} buffer
                            </div>
                          </div>
                        ) : (
                          <div>
                            <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: 4, width: 'fit-content' }}>
                              <AlertTriangle size={10} /> At Risk
                            </span>
                            <div style={{ fontSize: '0.6875rem', color: 'var(--warning)', marginTop: 3 }}>
                              −{formatCurrency(st.shortfall ?? 0)} short
                            </div>
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            id={`edit-ms-${m.id}`}
                            onClick={() => setEditingMilestone(m)}
                            style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', padding: '5px', borderRadius: 'var(--radius-sm)' }}
                            onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
                            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            id={`del-ms-${m.id}`}
                            onClick={() => onMilestoneDelete(m.id)}
                            style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', padding: '5px', borderRadius: 'var(--radius-sm)' }}
                            onMouseEnter={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.borderColor = 'var(--danger)'; }}
                            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
              {milestones.length > 0 && (
                <tfoot>
                  <tr style={{ background: 'var(--bg-base)', borderTop: '2px solid var(--border)' }}>
                    <td colSpan={4} style={{ padding: '11px 14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      Total ({milestones.length} milestones)
                    </td>
                    <td style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
                      {formatCurrency(totalCost)}
                    </td>
                    <td colSpan={3} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </motion.div>

      {/* Drawer */}
      {editingMilestone !== null && (
        <MilestoneFormDrawer
          milestone={editingMilestone === 'new' ? null : editingMilestone}
          currentAge={user.age}
          endAge={financialState.endAge}
          existingMilestones={milestones}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setEditingMilestone(null)}
        />
      )}
    </div>
  );
};
