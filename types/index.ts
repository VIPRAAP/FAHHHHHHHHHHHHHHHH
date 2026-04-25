export interface User {
  name: string;
  email: string;
  age: number;
  avatar: string;
}

export interface Milestone {
  id: string;
  label: string;
  age: number;
  cost: number;
  category: MilestoneCategory;
  notes?: string;
}

export type MilestoneCategory =
  | 'housing'
  | 'business'
  | 'travel'
  | 'education'
  | 'marriage'
  | 'vehicle'
  | 'investment'
  | 'retirement'
  | 'other';

export interface FinancialState {
  initialAmount: number;
  monthlySavings: number;
  interestRate: number;
  inflationRate: number;
  startAge: number;
  endAge: number;
}

export interface SalaryBreakdown {
  grossCTC: number;            // Annual gross CTC
  basicSalary: number;         // Usually 40–50% of gross
  hra: number;                 // House Rent Allowance
  specialAllowance: number;    // Rest of fixed pay
  pfEmployee: number;          // 12% of basic (employee contribution)
  pfEmployer: number;          // 12% of basic (employer)
  professionalTax: number;     // Monthly PT (₹200 typical)
  incomeTax: number;           // Annual IT / 12 = monthly TDS
  otherDeductions: number;     // Insurance ESIC etc
}

export interface BudgetItem {
  id: string;
  category: BudgetCategory;
  label: string;
  amount: number;              // Monthly amount
  isEMI?: boolean;
}

export type BudgetCategory =
  | 'housing'
  | 'food'
  | 'transport'
  | 'utilities'
  | 'subscriptions'
  | 'health'
  | 'entertainment'
  | 'emi'
  | 'misc';

export interface Insurance {
  id: string;
  type: InsuranceType;
  provider: string;
  annualPremium: number;
  coverAmount: number;
  renewalMonth: number;
}

export type InsuranceType = 'health' | 'term' | 'vehicle' | 'home' | 'other';

export interface UserFinancials {
  salary: SalaryBreakdown;
  budgetItems: BudgetItem[];
  insurances: Insurance[];
  whatIfMonthlySavings: number;   // For scenario comparison
  whatIfInterestRate: number;
}

export interface YearlyProjection {
  age: number;
  balance: number;
  savings: number;
  interest: number;
  expenses: number;
  // What-if scenario
  whatIfBalance?: number;
}

export interface MilestoneStatus {
  milestoneId: string;
  age: number;
  cost: number;
  balance: number;
  status: 'on-track' | 'at-risk';
  shortfall?: number;
  surplus?: number;
}

export type ZoomLevel = 'full' | 'decade' | 'five-year';

export type AppTab = 'overview' | 'income' | 'timeline' | 'milestones' | 'investments';

export interface MilestoneTemplate {
  label: string;
  category: MilestoneCategory;
  defaultAge: number;
  estimatedCost: number;
  description: string;
}
