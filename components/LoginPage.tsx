import { useState } from 'react';
import { User } from '../types';
import { motion } from 'framer-motion';
import { TrendingUp, Shield, BarChart2, ArrowRight } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(28);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (!email.trim() || !email.includes('@')) { setError('Please enter a valid email.'); return; }
    if (age < 18 || age > 75) { setError('Age must be between 18 and 75.'); return; }
    onLogin({ name: name.trim(), email: email.trim(), age, avatar: name.trim().charAt(0).toUpperCase() });
  };

  const features = [
    { icon: BarChart2, title: 'Salary & TDS Planner', desc: 'Model your CTC, compute net take-home with deductions' },
    { icon: TrendingUp, title: 'Life Milestone Timeline', desc: 'Drag-to-place goals on an interactive age-indexed axis' },
    { icon: Shield, title: 'Compound Projection', desc: 'Forward-simulate your corpus against sequential drawdowns' },
  ];

  return (
    <div className="login-bg min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">

        {/* Left — Product intro */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55 }}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div style={{ background: 'linear-gradient(135deg, #4F6EF7 0%, #6366F1 100%)', borderRadius: 12, width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>Project Horizon</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Financial Life Planner</div>
            </div>
          </div>

          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, marginBottom: 16, color: 'var(--text-primary)' }}>
            Plan every decade<br />
            <span style={{ background: 'linear-gradient(90deg, #4F6EF7, #818CF8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>before it arrives.</span>
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.65, marginBottom: 36 }}>
            A professional-grade financial planning tool for working professionals — model your salary, map life milestones, and project your corpus with compound accuracy.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                  background: 'var(--accent-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Icon size={16} color="var(--accent)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 2 }}>{title}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right — Login form */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="card"
          style={{ padding: '36px 32px' }}
        >
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>Get started</h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>No account needed — all data stays in your browser.</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="form-label">Full Name</label>
              <input
                id="login-name"
                type="text"
                className="form-input"
                placeholder="Aditya Kumar"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div>
              <label className="form-label">Work Email</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="aditya@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Current Age</label>
              <input
                id="login-age"
                type="number"
                className="form-input"
                min={18}
                max={75}
                value={age}
                onChange={e => setAge(Number(e.target.value))}
                required
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 5 }}>
                Used as the starting point on your financial timeline.
              </div>
            </div>

            {error && (
              <div style={{
                background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: 'var(--radius-md)', padding: '10px 14px',
                fontSize: '0.8125rem', color: 'var(--danger)'
              }}>
                {error}
              </div>
            )}

            <motion.button
              id="login-submit"
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            >
              Open My Dashboard <ArrowRight size={16} />
            </motion.button>
          </form>

          <div style={{
            marginTop: 24, paddingTop: 20,
            borderTop: '1px solid var(--border)',
            display: 'flex', gap: 20, justifyContent: 'center'
          }}>
            {['Offline-first', '100% Private', 'No Signup'].map(t => (
              <span key={t} style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 500 }}>✓ {t}</span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
