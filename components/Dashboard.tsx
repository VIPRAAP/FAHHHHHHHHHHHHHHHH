import { useMemo } from 'react';
import { User, FinancialState, Milestone, ZoomLevel, UserFinancials, AppTab } from '../types';
import { calculateProjections, calculateMilestoneStatuses } from '../utils/financialCalculations';
import { Navbar } from './Navbar';
import { OverviewTab } from './OverviewTab';
import { IncomeTab } from './IncomeTab';
import { TimelineTab } from './TimelineTab';
import { MilestonePlannerTab } from './MilestonePlannerTab';
import { InvestmentTab } from './InvestmentTab';

interface DashboardProps {
  user: User;
  financialState: FinancialState;
  userFinancials: UserFinancials;
  milestones: Milestone[];
  zoomLevel: ZoomLevel;
  inflationEnabled: boolean;
  activeTab: AppTab;
  onLogout: () => void;
  onFinancialStateChange: (state: FinancialState) => void;
  onUserFinancialsChange: (f: UserFinancials) => void;
  onMilestonesChange: (milestones: Milestone[]) => void;
  onZoomChange: (level: ZoomLevel) => void;
  onInflationToggle: (enabled: boolean) => void;
  onTabChange: (tab: AppTab) => void;
  onMilestoneMove: (id: string, age: number) => void;
  onMilestoneSave: (milestone: Milestone) => void;
  onMilestoneDelete: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user, financialState, userFinancials, milestones, zoomLevel,
  inflationEnabled, activeTab, onLogout, onFinancialStateChange,
  onUserFinancialsChange, onMilestonesChange, onZoomChange, onInflationToggle,
  onTabChange, onMilestoneMove, onMilestoneSave, onMilestoneDelete,
}) => {
  const projections = useMemo(
    () => calculateProjections(
      financialState, milestones, inflationEnabled,
      userFinancials.whatIfMonthlySavings,
      userFinancials.whatIfInterestRate
    ),
    [financialState, milestones, inflationEnabled, userFinancials.whatIfMonthlySavings, userFinancials.whatIfInterestRate]
  );

  const milestoneStatuses = useMemo(
    () => calculateMilestoneStatuses(financialState, milestones, inflationEnabled),
    [financialState, milestones, inflationEnabled]
  );

  const handleAddMilestone = () => {
    const newM: Milestone = {
      id: Date.now().toString(),
      label: '',
      age: user.age + 5,
      cost: 1000000,
      category: 'other',
    };
    onMilestoneSave(newM);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <Navbar user={user} activeTab={activeTab} onTabChange={onTabChange} onLogout={onLogout} />

      <main style={{ padding: '28px 28px', maxWidth: 1400, margin: '0 auto' }}>
        {activeTab === 'overview' && (
          <OverviewTab
            user={user}
            financialState={financialState}
            userFinancials={userFinancials}
            milestones={milestones}
            projections={projections}
            milestoneStatuses={milestoneStatuses}
            inflationEnabled={inflationEnabled}
            onTabChange={onTabChange}
          />
        )}

        {activeTab === 'income' && (
          <IncomeTab
            userFinancials={userFinancials}
            onUserFinancialsChange={onUserFinancialsChange}
            financialState={financialState}
            onFinancialStateChange={onFinancialStateChange}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineTab
            user={user}
            financialState={financialState}
            milestones={milestones}
            milestoneStatuses={milestoneStatuses}
            projections={projections}
            zoomLevel={zoomLevel}
            inflationEnabled={inflationEnabled}
            onZoomChange={onZoomChange}
            onInflationToggle={onInflationToggle}
            onFinancialStateChange={onFinancialStateChange}
            onMilestoneMove={onMilestoneMove}
            onMilestoneClick={onMilestoneSave}
            onAddMilestone={() => onTabChange('milestones')}
          />
        )}

        {activeTab === 'milestones' && (
          <MilestonePlannerTab
            user={user}
            financialState={financialState}
            milestones={milestones}
            milestoneStatuses={milestoneStatuses}
            inflationEnabled={inflationEnabled}
            onMilestoneSave={onMilestoneSave}
            onMilestoneDelete={onMilestoneDelete}
            onMilestonesChange={onMilestonesChange}
          />
        )}

        {activeTab === 'investments' && (
          <InvestmentTab
            user={user}
            financialState={financialState}
            userFinancials={userFinancials}
            milestones={milestones}
            projections={projections}
            milestoneStatuses={milestoneStatuses}
            inflationEnabled={inflationEnabled}
            onFinancialStateChange={onFinancialStateChange}
            onUserFinancialsChange={onUserFinancialsChange}
            onInflationToggle={onInflationToggle}
          />
        )}
      </main>
    </div>
  );
};
