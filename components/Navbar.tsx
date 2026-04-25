import { AppTab, User } from '../types';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Wallet, Map, Flag, TrendingUp, LogOut, ChevronRight
} from 'lucide-react';

interface NavbarProps {
  user: User;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onLogout: () => void;
}

const TABS: { id: AppTab; label: string; icon: typeof LayoutDashboard; short: string }[] = [
  { id: 'overview',     label: 'Overview',          icon: LayoutDashboard, short: 'Overview' },
  { id: 'income',       label: 'Income & Expenses', icon: Wallet,          short: 'Income' },
  { id: 'timeline',     label: 'Life Timeline',     icon: Map,             short: 'Timeline' },
  { id: 'milestones',   label: 'Milestone Planner', icon: Flag,            short: 'Milestones' },
  { id: 'investments',  label: 'Investments',       icon: TrendingUp,      short: 'Invest' },
];

export const Navbar: React.FC<NavbarProps> = ({ user, activeTab, onTabChange, onLogout }) => {
  return (
    <header style={{
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      {/* Top bar */}
      <div style={{
        padding: '0 24px',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 7,
            background: 'linear-gradient(135deg, #4F6EF7 0%, #6366F1 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <TrendingUp size={15} color="#fff" />
          </div>
          <div>
            <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              Project Horizon
            </span>
            <ChevronRight size={12} color="var(--text-muted)" style={{ display: 'inline', margin: '0 4px' }} />
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {TABS.find(t => t.id === activeTab)?.label}
            </span>
          </div>
        </div>

        {/* User + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.8125rem', color: '#fff',
              flexShrink: 0,
            }}>
              {user.avatar}
            </div>
            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>{user.name}</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Age {user.age}</div>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onLogout}
            className="btn btn-ghost btn-sm"
            style={{ gap: 5 }}
          >
            <LogOut size={13} /> Logout
          </motion.button>
        </div>
      </div>

      {/* Tab bar */}
      <div className="tab-bar" style={{ gap: 0 }}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              className={`tab-item ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
