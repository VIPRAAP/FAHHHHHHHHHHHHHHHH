import { useState } from 'react';
import { User, FinancialState, Milestone, MilestoneStatus, YearlyProjection, UserFinancials } from '../types';
import { ProjectionChart } from './ProjectionChart';
import { formatCurrency } from '../utils/financialCalculations';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, Info } from 'lucide-react';

interface InvestmentTabProps {
  user: User;
  financialState: FinancialState;
  userFinancials: UserFinancials;
  milestones: Milestone[];
  projections: YearlyProjection[];
  milestoneStatuses: MilestoneStatus[];
  inflationEnabled: boolean;
  onFinancialStateChange: (s: FinancialState) => void;
  onUserFinancialsChange: (f: UserFinancials) => void;
  onInflationToggle: (e: boolean) => void;
}

export const InvestmentTab: React.FC<InvestmentTabProps> = ({
  user, financialState, userFinancials, milestones, projections,
  milestoneStatuses, inflationEnabled, onFinancialStateChange,
  onUserFinancialsChange, onInflationToggle,
}) => {
  const [localWhatIfSavings, setLocalWhatIfSavings] = useState(userFinancials.whatIfMonthlySavings);
  const [localWhatIfRate, setLocalWhatIfRate] = useState(userFinancials.whatIfInterestRate);

  const applyWhatIf = () => {
    onUserFinancialsChange({
      ...userFinancials,
      whatIfMonthlySavings: localWhatIfSavings,
      whatIfInterestRate: localWhatIfRate,
    });
  };

  const currentFinal = projections.length > 0 ? projections[projections.length - 1] : null;
  const whatIfFinal  = projections.length > 0 ? projections[projections.length - 1].whatIfBalance : null;
  const diffAtEnd    = (whatIfFinal ?? 0) - (currentFinal?.balance ?? 0);

  const retirementAge = 60 as const;
  const retirementRow = projections.find(p => p.age === retirementAge);
  const whatIfRetirement = retirementRow?.whatIfBalance;

  const KEY_AGES = [30, 40, 50, 60, 70, 80];

  const milestoneGrid = milestoneStatuses.map(st => {
    const m = milestones.find(x => x.id === st.milestoneId);
    return { ...st, label: m?.label ?? '—' };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Investments & Projection</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Compound growth simulation with milestone drawdowns, scenario comparison, and inflation adjustment.
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => onInflationToggle(!inflationEnabled)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 16px', borderRadius: 'var(--radius-md)',
            border: `1px solid ${inflationEnabled ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`,
            background: inflationEnabled ? 'rgba(245,158,11,0.1)' : 'var(--bg-surface)',
            color: inflationEnabled ? '#F59E0B' : 'var(--text-muted)',
            cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            fontWeight: 600, fontSize: '0.8125rem',
          }}
        >
          <Zap size={14} /> Inflation Adjustment {inflationEnabled ? 'ON' : 'OFF'}
          {inflationEnabled && <span style={{ fontSize: '0.75rem' }}>({financialState.inflationRate}%)</span>}
        </motion.button>
      </motion.div>

      {/* Scenario compare strip */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }}
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}
      >
        {/* Current scenario */}
        <div className="card" style={{ padding: '18px 22px', borderLeft: '3px solid var(--accent)' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Current Scenario</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div className="form-label">Monthly Savings (₹)</div>
              <input
                id="inv-monthly-savings"
                type="number"
                className="form-input"
                value={financialState.monthlySavings}
                onChange={e => onFinancialStateChange({ ...financialState, monthlySavings: Number(e.target.value) })}
                step={1000}
              />
            </div>
            <div>
              <div className="form-label">Return Rate (% / yr)</div>
              <input
                id="inv-interest-rate"
                type="number"
                className="form-input"
                value={financialState.interestRate}
                onChange={e => onFinancialStateChange({ ...financialState, interestRate: Number(e.target.value) })}
                step={0.5} min={1} max={30}
              />
            </div>
            <div>
              <div className="form-label">Starting Corpus (₹)</div>
              <input
                id="inv-initial-amount"
                type="number"
                className="form-input"
                value={financialState.initialAmount}
                onChange={e => onFinancialStateChange({ ...financialState, initialAmount: Number(e.target.value) })}
                step={10000}
              />
            </div>
            <div>
              <div className="form-label">Inflation Rate (% / yr)</div>
              <input
                id="inv-inflation-rate"
                type="number"
                className="form-input"
                value={financialState.inflationRate}
                onChange={e => onFinancialStateChange({ ...financialState, inflationRate: Number(e.target.value) })}
                disabled={!inflationEnabled}
                step={0.5} min={1} max={15}
              />
            </div>
          </div>
          <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--accent-subtle)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Corpus at 60</div>
            <div style={{ fontWeight: 800, fontSize: '1.375rem', color: 'var(--accent)' }}>
              {retirementRow ? formatCurrency(retirementRow.balance) : '—'}
            </div>
          </div>
        </div>

        {/* What-if scenario */}
        <div className="card" style={{ padding: '18px 22px', borderLeft: '3px solid #22C55E' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>What-If Scenario</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div className="form-label">Monthly Savings (₹)</div>
              <input
                id="whatif-savings"
                type="number"
                className="form-input"
                value={localWhatIfSavings}
                onChange={e => setLocalWhatIfSavings(Number(e.target.value))}
                step={1000}
                style={{ borderColor: 'rgba(34,197,94,0.4)' }}
              />
            </div>
            <div>
              <div className="form-label">Return Rate (% / yr)</div>
              <input
                id="whatif-rate"
                type="number"
                className="form-input"
                value={localWhatIfRate}
                onChange={e => setLocalWhatIfRate(Number(e.target.value))}
                step={0.5} min={1} max={30}
                style={{ borderColor: 'rgba(34,197,94,0.4)' }}
              />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <button
                id="apply-whatif"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', background: '#16A34A', boxShadow: 'none' }}
                onClick={applyWhatIf}
                onMouseEnter={e => (e.currentTarget.style.background = '#15803D')}
                onMouseLeave={e => (e.currentTarget.style.background = '#16A34A')}
              >
                <TrendingUp size={13} /> Apply &amp; Recalculate
              </button>
            </div>
          </div>
          <div style={{ marginTop: 14, padding: '10px 14px', background: 'rgba(34,197,94,0.08)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>What-If Corpus at 60</div>
            <div style={{ fontWeight: 800, fontSize: '1.375rem', color: '#22C55E' }}>
              {whatIfRetirement ? formatCurrency(whatIfRetirement) : '—'}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Delta banner */}
      {diffAtEnd !== 0 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}
          style={{
            background: diffAtEnd > 0 ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)',
            border: `1px solid ${diffAtEnd > 0 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
            borderRadius: 'var(--radius-md)', padding: '12px 18px',
            display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem',
            color: diffAtEnd > 0 ? 'var(--success)' : 'var(--danger)',
          }}
        >
          <TrendingUp size={16} />
          <span>
            What-If scenario {diffAtEnd > 0 ? 'adds' : 'loses'} <strong>{formatCurrency(Math.abs(diffAtEnd))}</strong> compared to current
            at age {financialState.endAge}.
          </span>
        </motion.div>
      )}

      {/* Main chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="card"
        style={{ padding: '20px 22px' }}
      >
        <div className="section-header">
          <div>
            <div className="section-title">Compound Savings Projection</div>
            <div className="section-sub">Current vs what-if scenario — milestone drawdowns included</div>
          </div>
        </div>
        <div style={{ height: 360 }}>
          <ProjectionChart
            projections={projections}
            milestones={milestones}
            currentAge={user.age}
            zoomLevel="full"
            showWhatIf={true}
          />
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Age-wise corpus table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="card" style={{ overflow: 'hidden' }}
        >
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <div className="section-title">Corpus Milestones by Age</div>
            <div className="section-sub">Projected balance at key life stages</div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Age</th>
                <th style={{ textAlign: 'right' }}>Current</th>
                <th style={{ textAlign: 'right' }}>What-If</th>
                <th style={{ textAlign: 'right' }}>Delta</th>
              </tr>
            </thead>
            <tbody>
              {KEY_AGES.map(age => {
                const row = projections.find(p => p.age === age);
                if (!row) return null;
                const delta = (row.whatIfBalance ?? 0) - row.balance;
                return (
                  <tr key={age}>
                    <td style={{ fontWeight: 700 }}>Age {age}</td>
                    <td style={{ textAlign: 'right', color: 'var(--accent)', fontWeight: 600 }}>{formatCurrency(row.balance)}</td>
                    <td style={{ textAlign: 'right', color: '#22C55E', fontWeight: 600 }}>{formatCurrency(row.whatIfBalance ?? 0)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: delta >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {delta >= 0 ? '+' : ''}{formatCurrency(delta)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </motion.div>

        {/* Milestone feasibility */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="card" style={{ overflow: 'hidden' }}
        >
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <div className="section-title">Milestone Feasibility</div>
            <div className="section-sub">Capital drawdown impact on corpus</div>
          </div>
          {milestoneGrid.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Add milestones in the Milestone Planner to see feasibility analysis.
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Goal</th>
                  <th style={{ textAlign: 'right' }}>Age</th>
                  <th style={{ textAlign: 'right' }}>Cost</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {milestoneGrid.map(st => (
                  <tr key={st.milestoneId}>
                    <td style={{ fontWeight: 600, maxWidth: 140 }} className="truncate">{st.label}</td>
                    <td style={{ textAlign: 'right' }}>{st.age}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(st.cost)}</td>
                    <td>
                      {st.status === 'on-track' ? (
                        <span className="badge badge-success">✓ On Track</span>
                      ) : (
                        <span className="badge badge-warning">⚠ −{formatCurrency(st.shortfall ?? 0)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </div>

      {/* Footer note */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
        <Info size={13} color="var(--text-muted)" style={{ marginTop: 1, flexShrink: 0 }} />
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
          Projections use a forward-simulation pass: balance grows by compound interest each year, then capital drawdowns are subtracted at each milestone age, reducing the base for all subsequent compounding. This is more accurate than a standard FV formula.
        </div>
      </div>
    </div>
  );
};
