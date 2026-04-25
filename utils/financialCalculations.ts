import {
  FinancialState, Milestone, YearlyProjection, MilestoneStatus,
  SalaryBreakdown, UserFinancials
} from '../types';

// ─── Currency Formatter ────────────────────────────────────────────────────
export const formatCurrency = (amount: number, compact = true): string => {
  if (!isFinite(amount)) return '₹0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (!compact) {
    return sign + '₹' + Math.round(abs).toLocaleString('en-IN');
  }
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(2)}Cr`;
  if (abs >= 100_000)    return `${sign}₹${(abs / 100_000).toFixed(2)}L`;
  if (abs >= 1_000)      return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  return `${sign}₹${Math.round(abs)}`;
};

export const formatINR = (amount: number): string =>
  '₹' + Math.round(amount).toLocaleString('en-IN');

// ─── Salary Calculations ───────────────────────────────────────────────────
export const computeSalaryBreakdown = (grossCTC: number): SalaryBreakdown => {
  const monthly = grossCTC / 12;
  const basic = monthly * 0.40;
  const hra = monthly * 0.20;
  const specialAllowance = monthly * 0.40 - 1800; // typical structure
  const pfEmployee = basic * 0.12;
  const pfEmployer = basic * 0.12;
  const professionalTax = 200;
  // Simple tax slab (new regime approximation)
  const taxableAnnual = grossCTC - pfEmployee * 12 - 75000; // std deduction
  const incomeTax = Math.max(0, computeIncomeTax(taxableAnnual)) / 12;
  const otherDeductions = 500;

  return {
    grossCTC,
    basicSalary: basic,
    hra,
    specialAllowance: Math.max(0, specialAllowance),
    pfEmployee,
    pfEmployer,
    professionalTax,
    incomeTax,
    otherDeductions,
  };
};

export const computeIncomeTax = (taxableIncome: number): number => {
  // New tax regime FY 2024-25
  if (taxableIncome <= 300_000) return 0;
  if (taxableIncome <= 700_000) return (taxableIncome - 300_000) * 0.05;
  if (taxableIncome <= 1_000_000)
    return 20_000 + (taxableIncome - 700_000) * 0.10;
  if (taxableIncome <= 1_200_000)
    return 50_000 + (taxableIncome - 1_000_000) * 0.15;
  if (taxableIncome <= 1_500_000)
    return 80_000 + (taxableIncome - 1_200_000) * 0.20;
  return 140_000 + (taxableIncome - 1_500_000) * 0.30;
};

export const computeNetTakeHome = (s: SalaryBreakdown): number => {
  const monthly = s.grossCTC / 12;
  return monthly - s.pfEmployee - s.professionalTax - s.incomeTax - s.otherDeductions;
};

// ─── Monthly Surplus ───────────────────────────────────────────────────────
export const computeMonthlySurplus = (
  financials: UserFinancials
): number => {
  const netTakeHome = computeNetTakeHome(financials.salary);
  const totalBudget = financials.budgetItems.reduce((s, b) => s + b.amount, 0);
  const monthlyInsurance = financials.insurances.reduce(
    (s, ins) => s + ins.annualPremium / 12, 0
  );
  return netTakeHome - totalBudget - monthlyInsurance;
};

// ─── Projection Engine ────────────────────────────────────────────────────
export const calculateProjections = (
  state: FinancialState,
  milestones: Milestone[],
  inflationEnabled = false,
  whatIfSavings?: number,
  whatIfRate?: number
): YearlyProjection[] => {
  const projections: YearlyProjection[] = [];
  let balance = state.initialAmount;
  let whatIfBalance = state.initialAmount;

  const yearlySavings = state.monthlySavings * 12;
  const annualRate = state.interestRate / 100;
  const whatIfYearlySavings = (whatIfSavings ?? state.monthlySavings) * 12;
  const whatIfAnnualRate = ((whatIfRate ?? state.interestRate)) / 100;

  const milestonesByAge = new Map<number, Milestone[]>();
  milestones.forEach(m => {
    if (!milestonesByAge.has(m.age)) milestonesByAge.set(m.age, []);
    milestonesByAge.get(m.age)!.push(m);
  });

  for (let age = state.startAge; age <= state.endAge; age++) {
    const yearsAhead = age - state.startAge;

    // Main scenario
    balance += yearlySavings;
    const interest = balance * annualRate;
    balance += interest;

    // What-if scenario
    whatIfBalance += whatIfYearlySavings;
    const whatIfInterest = whatIfBalance * whatIfAnnualRate;
    whatIfBalance += whatIfInterest;

    let totalExpenses = 0;
    const milestonesAtAge = milestonesByAge.get(age) || [];
    milestonesAtAge.forEach(m => {
      const cost = inflationEnabled
        ? m.cost * Math.pow(1 + state.inflationRate / 100, yearsAhead)
        : m.cost;
      totalExpenses += cost;
      balance -= cost;
      whatIfBalance -= cost;
    });

    if (balance < 0) balance = 0;
    if (whatIfBalance < 0) whatIfBalance = 0;

    projections.push({
      age,
      balance,
      savings: yearlySavings,
      interest,
      expenses: totalExpenses,
      whatIfBalance,
    });
  }

  return projections;
};

// ─── Milestone Status ─────────────────────────────────────────────────────
export const calculateMilestoneStatuses = (
  state: FinancialState,
  milestones: Milestone[],
  inflationEnabled = false
): MilestoneStatus[] => {
  const statuses: MilestoneStatus[] = [];
  let balance = state.initialAmount;
  const yearlySavings = state.monthlySavings * 12;
  const annualRate = state.interestRate / 100;
  const sortedMilestones = [...milestones].sort((a, b) => a.age - b.age);

  for (let age = state.startAge; age <= state.endAge; age++) {
    const yearsAhead = age - state.startAge;
    balance += yearlySavings;
    balance += balance * annualRate;

    const milestonesAtAge = sortedMilestones.filter(m => m.age === age);
    milestonesAtAge.forEach(milestone => {
      const cost = inflationEnabled
        ? milestone.cost * Math.pow(1 + state.inflationRate / 100, yearsAhead)
        : milestone.cost;
      const canAfford = balance >= cost;
      const shortfall = canAfford ? 0 : cost - balance;
      const surplus = canAfford ? balance - cost : 0;

      statuses.push({
        milestoneId: milestone.id,
        age,
        cost,
        balance,
        status: canAfford ? 'on-track' : 'at-risk',
        shortfall: canAfford ? undefined : shortfall,
        surplus: canAfford ? surplus : undefined,
      });

      balance -= cost;
      if (balance < 0) balance = 0;
    });
  }

  return statuses;
};

// ─── Required Monthly Savings ──────────────────────────────────────────────
export const calculateRequiredMonthlySavings = (
  milestone: Milestone,
  currentAge: number,
  initialAmount: number,
  interestRate: number,
  existingMilestones: Milestone[] = []
): number => {
  const yearsToGoal = milestone.age - currentAge;
  if (yearsToGoal <= 0) return 0;

  const annualRate = interestRate / 100;
  let targetAmount = milestone.cost;
  existingMilestones
    .filter(m => m.age < milestone.age)
    .forEach(m => { targetAmount += m.cost; });

  const futureValueOfInitial = initialAmount * Math.pow(1 + annualRate, yearsToGoal);
  const remainingNeeded = targetAmount - futureValueOfInitial;
  if (remainingNeeded <= 0) return 0;

  const numerator = remainingNeeded * annualRate;
  const denominator = Math.pow(1 + annualRate, yearsToGoal) - 1;
  const requiredYearly = denominator !== 0
    ? numerator / denominator
    : remainingNeeded / yearsToGoal;

  return Math.ceil(requiredYearly / 12);
};

// ─── Inflation Adjust ──────────────────────────────────────────────────────
export const applyInflation = (cost: number, yearsAhead: number, rate: number) =>
  cost * Math.pow(1 + rate / 100, yearsAhead);
