import { useState } from 'react';
import { FinancialState, UserFinancials, BudgetItem, Insurance, BudgetCategory, InsuranceType } from '../types';
import { computeSalaryBreakdown, computeNetTakeHome, computeMonthlySurplus, formatCurrency, formatINR } from '../utils/financialCalculations';
import { motion } from 'framer-motion';
import { Plus, Trash2, Info, TrendingDown, TrendingUp } from 'lucide-react';

interface IncomeTabProps {
  userFinancials: UserFinancials;
  onUserFinancialsChange: (f: UserFinancials) => void;
  financialState: FinancialState;
  onFinancialStateChange: (s: FinancialState) => void;
}

const BUDGET_CATEGORIES: { key: BudgetCategory; label: string }[] = [
  { key: 'housing', label: 'Housing / Rent' },
  { key: 'food', label: 'Food & Groceries' },
  { key: 'transport', label: 'Transport' },
  { key: 'utilities', label: 'Utilities & Bills' },
  { key: 'subscriptions', label: 'Subscriptions' },
  { key: 'health', label: 'Health & Medical' },
  { key: 'entertainment', label: 'Entertainment' },
  { key: 'emi', label: 'Loan EMI' },
  { key: 'misc', label: 'Miscellaneous' },
];

const INSURANCE_TYPES: { key: InsuranceType; label: string }[] = [
  { key: 'health', label: 'Health Insurance' },
  { key: 'term', label: 'Term Life' },
  { key: 'vehicle', label: 'Vehicle Insurance' },
  { key: 'home', label: 'Home Insurance' },
  { key: 'other', label: 'Other' },
];

export const IncomeTab: React.FC<IncomeTabProps> = ({
  userFinancials, onUserFinancialsChange, financialState, onFinancialStateChange,
}) => {
  const [grossCTC, setGrossCTC] = useState(userFinancials.salary.grossCTC);
  const salary = computeSalaryBreakdown(grossCTC);
  const netTakeHome = computeNetTakeHome(salary);
  const totalBudget = userFinancials.budgetItems.reduce((s, b) => s + b.amount, 0);
  const totalInsurance = userFinancials.insurances.reduce((s, i) => s + i.annualPremium / 12, 0);
  const surplus = netTakeHome - totalBudget - totalInsurance;

  const updateCTC = (v: number) => {
    setGrossCTC(v);
    const newSalary = computeSalaryBreakdown(v);
    const netHome = computeNetTakeHome(newSalary);
    const est = Math.max(5000, Math.round((netHome - totalBudget - totalInsurance) * 0.8));
    onUserFinancialsChange({ ...userFinancials, salary: newSalary });
    onFinancialStateChange({ ...financialState, monthlySavings: est, initialAmount: financialState.initialAmount });
  };

  const updateBudget = (id: string, amount: number) => {
    onUserFinancialsChange({
      ...userFinancials,
      budgetItems: userFinancials.budgetItems.map(b => b.id === id ? { ...b, amount } : b),
    });
  };

  const updateBudgetCategory = (id: string, category: BudgetCategory) => {
    const cat = BUDGET_CATEGORIES.find(c => c.key === category);
    onUserFinancialsChange({
      ...userFinancials,
      budgetItems: userFinancials.budgetItems.map(b => b.id === id ? { ...b, category, label: cat?.label ?? b.label } : b),
    });
  };

  const addBudgetItem = () => {
    const newItem: BudgetItem = { id: Date.now().toString(), category: 'misc', label: 'New Expense', amount: 0 };
    onUserFinancialsChange({ ...userFinancials, budgetItems: [...userFinancials.budgetItems, newItem] });
  };

  const removeBudgetItem = (id: string) => {
    onUserFinancialsChange({ ...userFinancials, budgetItems: userFinancials.budgetItems.filter(b => b.id !== id) });
  };

  const addInsurance = () => {
    const ins: Insurance = { id: Date.now().toString(), type: 'health', provider: 'Provider', annualPremium: 10000, coverAmount: 500000, renewalMonth: 1 };
    onUserFinancialsChange({ ...userFinancials, insurances: [...userFinancials.insurances, ins] });
  };

  const removeInsurance = (id: string) => {
    onUserFinancialsChange({ ...userFinancials, insurances: userFinancials.insurances.filter(i => i.id !== id) });
  };

  const updateInsurance = (id: string, field: keyof Insurance, value: any) => {
    onUserFinancialsChange({
      ...userFinancials,
      insurances: userFinancials.insurances.map(ins => ins.id === id ? { ...ins, [field]: value } : ins),
    });
  };

  const SLabel = ({ children }: { children: React.ReactNode }) => (
    <label className="form-label">{children}</label>
  );

  const animProps = (i: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, delay: i * 0.06 },
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Page Header */}
      <motion.div {...animProps(0)}>
        <h2 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>Income & Expenses</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Model your salary, deductions, monthly budget and insurance to compute your real savings capacity.
        </p>
      </motion.div>

      {/* Surplus banner */}
      <motion.div {...animProps(1)} style={{
        background: surplus > 0 ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
        border: `1px solid ${surplus > 0 ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '16px 22px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {surplus > 0
            ? <TrendingUp size={20} color="#22C55E" />
            : <TrendingDown size={20} color="#EF4444" />}
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.375rem', color: 'var(--text-primary)' }}>
              {formatINR(Math.abs(surplus))}<span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-muted)', marginLeft: 6 }}>/ month</span>
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 1 }}>
              {surplus > 0 ? 'Monthly surplus available for savings & investments' : 'Monthly deficit — review your expenses'}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Breakdown</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Take-home {formatCurrency(netTakeHome)} − Budget {formatCurrency(totalBudget)} − Insurance {formatCurrency(totalInsurance)}
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 20 }}>
        {/* Salary Breakdown */}
        <motion.div {...animProps(2)}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div className="section-title">Salary Breakdown</div>
                <div className="section-sub">Enter your Annual CTC to auto-compute deductions</div>
              </div>
            </div>

            <div style={{ padding: '18px 22px' }}>
              <div style={{ marginBottom: 20 }}>
                <SLabel>Annual Gross CTC (₹)</SLabel>
                <input
                  id="gross-ctc"
                  type="number"
                  className="form-input"
                  value={grossCTC}
                  onChange={e => updateCTC(Number(e.target.value))}
                  step={50000}
                  style={{ fontWeight: 700, fontSize: '1rem' }}
                />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 5 }}>
                  Monthly gross: {formatINR(grossCTC / 12)}
                </div>
              </div>

              {/* Breakdown table */}
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th style={{ textAlign: 'right' }}>Monthly (₹)</th>
                    <th style={{ textAlign: 'right' }}>Annual (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Basic Salary', v: salary.basicSalary, isPositive: true },
                    { label: 'HRA', v: salary.hra, isPositive: true },
                    { label: 'Special Allowance', v: salary.specialAllowance, isPositive: true },
                  ].map(row => (
                    <tr key={row.label}>
                      <td style={{ color: 'var(--text-secondary)' }}>{row.label}</td>
                      <td style={{ textAlign: 'right', color: '#22C55E', fontWeight: 500 }}>+{Math.round(row.v).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{Math.round(row.v * 12).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '2px solid var(--border)' }}>
                    <td colSpan={3} style={{ padding: '6px 14px', background: 'var(--bg-base)', color: 'var(--text-muted)', fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      Deductions
                    </td>
                  </tr>
                  {[
                    { label: 'PF (Employee 12%)', v: salary.pfEmployee },
                    { label: 'Income Tax / TDS', v: salary.incomeTax },
                    { label: 'Professional Tax', v: salary.professionalTax },
                    { label: 'Other Deductions', v: salary.otherDeductions },
                  ].map(row => (
                    <tr key={row.label}>
                      <td style={{ color: 'var(--text-secondary)' }}>{row.label}</td>
                      <td style={{ textAlign: 'right', color: '#EF4444', fontWeight: 500 }}>−{Math.round(row.v).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{Math.round(row.v * 12).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  <tr style={{ background: 'var(--accent-subtle)', borderTop: '2px solid var(--border)' }}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Net Take-Home</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '1rem', color: 'var(--accent)' }}>
                      {Math.round(netTakeHome).toLocaleString('en-IN')}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent)' }}>
                      {Math.round(netTakeHome * 12).toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div style={{ marginTop: 16, padding: '10px 12px', background: 'var(--bg-base)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 6 }}>
                <Info size={13} color="var(--text-muted)" style={{ marginTop: 1, flexShrink: 0 }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  Computed using New Tax Regime FY 2024-25 slabs. PF employer contribution (₹{Math.round(salary.pfEmployer).toLocaleString()}/mo) is part of CTC but not take-home.
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right column: Budget + Insurance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Monthly Budget */}
          <motion.div {...animProps(3)}>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="section-title">Monthly Budget</div>
                <button className="btn btn-ghost btn-sm" onClick={addBudgetItem}>
                  <Plus size={13} /> Add Row
                </button>
              </div>
              <div style={{ overflow: 'auto', maxHeight: 300 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th style={{ textAlign: 'right' }}>Monthly (₹)</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {userFinancials.budgetItems.map(item => (
                      <tr key={item.id}>
                        <td style={{ padding: '7px 14px' }}>
                          <select
                            className="form-select"
                            value={item.category}
                            onChange={e => updateBudgetCategory(item.id, e.target.value as BudgetCategory)}
                            style={{ padding: '4px 28px 4px 8px', fontSize: '0.8125rem' }}
                          >
                            {BUDGET_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                          </select>
                        </td>
                        <td style={{ padding: '7px 14px', textAlign: 'right' }}>
                          <input
                            type="number"
                            value={item.amount}
                            onChange={e => updateBudget(item.id, Number(e.target.value))}
                            className="form-input"
                            style={{ width: 90, textAlign: 'right', padding: '4px 8px', fontSize: '0.8125rem' }}
                          />
                        </td>
                        <td style={{ padding: '7px 10px' }}>
                          <button onClick={() => removeBudgetItem(item.id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4, borderRadius: 4 }}
                            onMouseEnter={e => (e.currentTarget.style.color = 'var(--danger)')}
                            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: 'var(--bg-base)', borderTop: '2px solid var(--border)' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: 'var(--text-primary)' }}>Total</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--danger)' }}>
                        −{totalBudget.toLocaleString('en-IN')}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </motion.div>

          {/* Insurance */}
          <motion.div {...animProps(4)}>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="section-title">Insurance Premiums</div>
                <button className="btn btn-ghost btn-sm" onClick={addInsurance}>
                  <Plus size={13} /> Add
                </button>
              </div>
              <div style={{ overflow: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Provider</th>
                      <th style={{ textAlign: 'right' }}>Annual (₹)</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {userFinancials.insurances.map(ins => (
                      <tr key={ins.id}>
                        <td style={{ padding: '7px 14px' }}>
                          <select
                            className="form-select"
                            value={ins.type}
                            onChange={e => updateInsurance(ins.id, 'type', e.target.value)}
                            style={{ padding: '4px 28px 4px 8px', fontSize: '0.8125rem' }}
                          >
                            {INSURANCE_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                          </select>
                        </td>
                        <td style={{ padding: '7px 10px' }}>
                          <input
                            type="text"
                            value={ins.provider}
                            onChange={e => updateInsurance(ins.id, 'provider', e.target.value)}
                            className="form-input"
                            style={{ padding: '4px 8px', fontSize: '0.8125rem' }}
                          />
                        </td>
                        <td style={{ padding: '7px 10px', textAlign: 'right' }}>
                          <input
                            type="number"
                            value={ins.annualPremium}
                            onChange={e => updateInsurance(ins.id, 'annualPremium', Number(e.target.value))}
                            className="form-input"
                            style={{ width: 90, textAlign: 'right', padding: '4px 8px', fontSize: '0.8125rem' }}
                          />
                        </td>
                        <td style={{ padding: '7px 10px' }}>
                          <button onClick={() => removeInsurance(ins.id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4, borderRadius: 4 }}
                            onMouseEnter={e => (e.currentTarget.style.color = 'var(--danger)')}
                            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: 'var(--bg-base)', borderTop: '2px solid var(--border)' }}>
                      <td colSpan={2} style={{ padding: '10px 14px', fontWeight: 700, color: 'var(--text-primary)' }}>Monthly total</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: 'var(--warning)' }}>
                        −{Math.round(totalInsurance).toLocaleString('en-IN')}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </motion.div>

          {/* Savings input */}
          <motion.div {...animProps(5)}>
            <div className="card" style={{ padding: '18px 20px' }}>
              <div className="section-title" style={{ marginBottom: 14 }}>Savings & Investment</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <SLabel>Monthly Savings (₹)</SLabel>
                  <input
                    id="monthly-savings"
                    type="number"
                    className="form-input"
                    value={financialState.monthlySavings}
                    onChange={e => onFinancialStateChange({ ...financialState, monthlySavings: Number(e.target.value) })}
                    step={1000}
                  />
                </div>
                <div>
                  <SLabel>Current Corpus (₹)</SLabel>
                  <input
                    id="initial-amount"
                    type="number"
                    className="form-input"
                    value={financialState.initialAmount}
                    onChange={e => onFinancialStateChange({ ...financialState, initialAmount: Number(e.target.value) })}
                    step={10000}
                  />
                </div>
                <div>
                  <SLabel>Expected Return (%/yr)</SLabel>
                  <input
                    id="interest-rate"
                    type="number"
                    className="form-input"
                    value={financialState.interestRate}
                    onChange={e => onFinancialStateChange({ ...financialState, interestRate: Number(e.target.value) })}
                    step={0.5} min={1} max={30}
                  />
                </div>
                <div>
                  <SLabel>Inflation Rate (%/yr)</SLabel>
                  <input
                    id="inflation-rate"
                    type="number"
                    className="form-input"
                    value={financialState.inflationRate}
                    onChange={e => onFinancialStateChange({ ...financialState, inflationRate: Number(e.target.value) })}
                    step={0.5} min={1} max={15}
                  />
                </div>
              </div>
              {surplus > 0 && (
                <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--success-bg)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--success)' }}>
                  💡 Your surplus of {formatINR(surplus)}/mo can support {formatCurrency(financialState.monthlySavings)}/mo in savings + {formatINR(Math.max(0, surplus - financialState.monthlySavings))} buffer.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
