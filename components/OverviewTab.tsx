import { motion } from 'framer-motion';
import { User, FinancialState, Milestone, MilestoneStatus, YearlyProjection, UserFinancials, AppTab } from '../types';
import { formatCurrency, computeNetTakeHome, computeMonthlySurplus } from '../utils/financialCalculations';
import { TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle, ArrowRight, DollarSign, Landmark } from 'lucide-react';

interface OverviewTabProps {
  user: User;
  financialState: FinancialState;
  userFinancials: UserFinancials;
  milestones: Milestone[];
  projections: YearlyProjection[];
  milestoneStatuses: MilestoneStatus[];
  inflationEnabled: boolean;
  onTabChange: (tab: AppTab) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  user, financialState, userFinancials, milestones, projections, milestoneStatuses, inflationEnabled, onTabChange,
}) => {
  const finalProjection = projections.length > 0 ? projections[projections.length - 1] : null;
  const retirementProjection = projections.find(p => p.age === 60);
  const onTrack = milestoneStatuses.filter(s => s.status === 'on-track').length;
  const atRisk = milestoneStatuses.filter(s => s.status === 'at-risk').length;
  const netTakeHome = computeNetTakeHome(userFinancials.salary);
  const surplus = computeMonthlySurplus(userFinancials);
  const totalMilestoneCost = milestones.reduce((s, m) => s + m.cost, 0);

  const stats = [
    {
      label: 'Net Monthly Take-Home',
      value: formatCurrency(netTakeHome),
      sub: `Gross CTC: ${formatCurrency(userFinancials.salary.grossCTC)}/yr`,
      icon: DollarSign,
      color: '#4F6EF7',
      bg: 'rgba(79,110,247,0.1)',
    },
    {
      label: 'Monthly Surplus',
      value: formatCurrency(surplus),
      sub: surplus > 0 ? 'Available for savings & investments' : 'Expenses exceed income',
      icon: surplus > 0 ? TrendingUp : TrendingDown,
      color: surplus > 0 ? '#22C55E' : '#EF4444',
      bg: surplus > 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
    },
    {
      label: 'Projected Corpus at 60',
      value: retirementProjection ? formatCurrency(retirementProjection.balance) : '—',
      sub: `Based on ₹${financialState.monthlySavings.toLocaleString()}/mo savings @ ${financialState.interestRate}%`,
      icon: Landmark,
      color: '#A855F7',
      bg: 'rgba(168,85,247,0.1)',
    },
    {
      label: 'Total Milestone Cost',
      value: formatCurrency(totalMilestoneCost),
      sub: `${milestones.length} milestones planned`,
      icon: Target,
      color: '#F59E0B',
      bg: 'rgba(245,158,11,0.1)',
    },
  ];

  const animProps = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, delay: i * 0.07 },
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Welcome Row */}
      <motion.div {...animProps(0)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Good day, {user.name.split(' ')[0]} 👋</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Here's a snapshot of your financial plan. Age {user.age} → 80.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => onTabChange('income')}>
            Update Income <ArrowRight size={12} />
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onTabChange('milestones')}>
            Add Milestone <ArrowRight size={12} />
          </button>
        </div>
      </motion.div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} {...animProps(i + 1)} className="stat-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div className="stat-label">{s.label}</div>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={15} color={s.color} />
                </div>
              </div>
              <div className="stat-value" style={{ fontSize: '1.5rem' }}>{s.value}</div>
              <div className="stat-sub">{s.sub}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
        {/* Milestone Status */}
        <motion.div {...animProps(5)} className="card" style={{ padding: 22 }}>
          <div className="section-header">
            <div>
              <div className="section-title">Milestone Status</div>
              <div className="section-sub">{milestones.length} goals planned</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onTabChange('milestones')}>
              View all <ArrowRight size={12} />
            </button>
          </div>

          {milestones.length === 0 ? (
            <div style={{ padding: '32px 0', textAlign: 'center' }}>
              <Target size={32} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No milestones yet.</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => onTabChange('milestones')}>
                Add your first milestone
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                <div className="badge badge-success" style={{ padding: '6px 14px', fontSize: '0.8125rem' }}>
                  <CheckCircle size={13} /> {onTrack} On Track
                </div>
                <div className="badge badge-warning" style={{ padding: '6px 14px', fontSize: '0.8125rem' }}>
                  <AlertTriangle size={13} /> {atRisk} At Risk
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {milestones.slice(0, 5).map(m => {
                  const st = milestoneStatuses.find(s => s.milestoneId === m.id);
                  return (
                    <div key={m.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-base)',
                      border: '1px solid var(--border)',
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>{m.label || '(Unnamed)'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Age {m.age} • {formatCurrency(m.cost)}</div>
                      </div>
                      <span className={`badge ${st?.status === 'on-track' ? 'badge-success' : 'badge-warning'}`}>
                        {st?.status === 'on-track' ? '✓ On Track' : `⚠ Short ${formatCurrency(st?.shortfall ?? 0)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>

        {/* Quick Links */}
        <motion.div {...animProps(6)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { tab: 'income' as AppTab, icon: DollarSign, title: 'Income & Budget', desc: 'Salary breakdown, TDS, budget tracker' },
            { tab: 'timeline' as AppTab, icon: Target, title: 'Life Timeline', desc: 'Drag milestones on the age axis' },
            { tab: 'investments' as AppTab, icon: TrendingUp, title: 'Projection & Scenarios', desc: 'Compare savings rates, inflation toggle' },
          ].map((link) => {
            const Icon = link.icon;
            return (
              <motion.button
                key={link.tab}
                whileHover={{ x: 3 }}
                onClick={() => onTabChange(link.tab)}
                className="card"
                style={{
                  padding: '16px 18px', cursor: 'pointer', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left',
                  background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                <div style={{
                  width: 38, height: 38, borderRadius: 9, background: 'var(--accent-subtle)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Icon size={17} color="var(--accent)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 2 }}>{link.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{link.desc}</div>
                </div>
                <ArrowRight size={14} color="var(--text-muted)" />
              </motion.button>
            );
          })}
          
          {/* Corpus summary */}
          <div className="card-elevated" style={{ padding: '16px 18px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Corpus at {financialState.endAge}
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>
              {finalProjection ? formatCurrency(finalProjection.balance) : '—'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {inflationEnabled ? 'Inflation-adjusted projection' : 'Nominal projection (inflation off)'}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
