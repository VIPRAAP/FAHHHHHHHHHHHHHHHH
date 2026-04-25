import { useState, useCallback } from 'react';
import { User, FinancialState, Milestone, ZoomLevel, UserFinancials, AppTab, BudgetItem, Insurance } from './types';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { computeSalaryBreakdown } from './utils/financialCalculations';

function App() {
  const [user, setUser] = useState<User | null>(null);

  const [financialState, setFinancialState] = useState<FinancialState>({
    initialAmount: 500000,
    monthlySavings: 25000,
    interestRate: 12,
    inflationRate: 6,
    startAge: 20,
    endAge: 80,
  });

  const defaultSalary = computeSalaryBreakdown(1200000); // 12L CTC default

  const [userFinancials, setUserFinancials] = useState<UserFinancials>({
    salary: defaultSalary,
    budgetItems: [
      { id: '1', category: 'housing', label: 'Rent / EMI', amount: 20000 },
      { id: '2', category: 'food', label: 'Food & Groceries', amount: 8000 },
      { id: '3', category: 'transport', label: 'Transport / Fuel', amount: 3000 },
      { id: '4', category: 'utilities', label: 'Utilities & Bills', amount: 2500 },
      { id: '5', category: 'subscriptions', label: 'Subscriptions & OTT', amount: 1000 },
      { id: '6', category: 'misc', label: 'Miscellaneous', amount: 3000 },
    ] as BudgetItem[],
    insurances: [
      { id: '1', type: 'health', provider: 'Star Health', annualPremium: 18000, coverAmount: 500000, renewalMonth: 3 },
      { id: '2', type: 'term', provider: 'LIC', annualPremium: 12000, coverAmount: 10000000, renewalMonth: 1 },
    ] as Insurance[],
    whatIfMonthlySavings: 35000,
    whatIfInterestRate: 12,
  });

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>('full');
  const [inflationEnabled, setInflationEnabled] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('overview');

  const handleLogin = useCallback((userData: User) => {
    setUser(userData);
    setFinancialState(prev => ({ ...prev, startAge: userData.age }));
  }, []);

  const handleLogout = useCallback(() => setUser(null), []);

  const handleMilestoneMove = useCallback((id: string, newAge: number) => {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, age: newAge } : m));
  }, []);

  const handleMilestoneSave = useCallback((milestone: Milestone) => {
    setMilestones(prev => {
      const exists = prev.find(m => m.id === milestone.id);
      return exists ? prev.map(m => m.id === milestone.id ? milestone : m) : [...prev, milestone];
    });
  }, []);

  const handleMilestoneDelete = useCallback((id: string) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
  }, []);

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return (
    <Dashboard
      user={user}
      financialState={financialState}
      userFinancials={userFinancials}
      milestones={milestones}
      zoomLevel={zoomLevel}
      inflationEnabled={inflationEnabled}
      activeTab={activeTab}
      onLogout={handleLogout}
      onFinancialStateChange={setFinancialState}
      onUserFinancialsChange={setUserFinancials}
      onMilestonesChange={setMilestones}
      onZoomChange={setZoomLevel}
      onInflationToggle={setInflationEnabled}
      onTabChange={setActiveTab}
      onMilestoneMove={handleMilestoneMove}
      onMilestoneSave={handleMilestoneSave}
      onMilestoneDelete={handleMilestoneDelete}
    />
  );
}

export default App;
