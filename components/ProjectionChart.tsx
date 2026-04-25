import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { YearlyProjection, Milestone, ZoomLevel } from '../types';
import { formatCurrency } from '../utils/financialCalculations';
import { CATEGORY_CONFIG } from '../data/milestoneTemplates';

interface ProjectionChartProps {
  projections: YearlyProjection[];
  milestones: Milestone[];
  currentAge: number;
  zoomLevel: ZoomLevel;
  showWhatIf?: boolean;
}

const CustomTooltip = ({ active, payload, milestones }: any) => {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  const mAtAge = milestones.filter((m: Milestone) => m.age === data.age);

  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)',
      padding: '12px 16px',
      boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
      minWidth: 200,
    }}>
      <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 8 }}>
        Age {data.age}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <ChartRow label="Projected Balance" value={formatCurrency(data.balance)} color="#4F6EF7" />
        {data.whatIfBalance !== undefined && (
          <ChartRow label="What-If Balance" value={formatCurrency(data.whatIfBalance)} color="#22C55E" />
        )}
        {data.expenses > 0 && (
          <ChartRow label="Milestone Cost" value={`−${formatCurrency(data.expenses)}`} color="#F59E0B" />
        )}
        <ChartRow label="Year's Interest" value={`+${formatCurrency(data.interest)}`} color="#818CF8" />
      </div>
      {mAtAge.length > 0 && (
        <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          {mAtAge.map((m: Milestone) => (
            <div key={m.id} style={{ fontSize: '0.75rem', color: CATEGORY_CONFIG[m.category].textColor, fontWeight: 600 }}>
              {CATEGORY_CONFIG[m.category].icon} {m.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ChartRow = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, fontSize: '0.75rem' }}>
    <span style={{ color: 'var(--text-muted)' }}>{label}</span>
    <span style={{ color, fontWeight: 700 }}>{value}</span>
  </div>
);

export const ProjectionChart: React.FC<ProjectionChartProps> = ({
  projections, milestones, currentAge, zoomLevel, showWhatIf = true,
}) => {
  const tickFormatter = (v: number) => formatCurrency(v);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={projections} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#4F6EF7" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#4F6EF7" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="whatIfGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#22C55E" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            vertical={false}
          />

          <XAxis
            dataKey="age"
            stroke="var(--border)"
            tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
          />

          <YAxis
            stroke="var(--border)"
            tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={tickFormatter}
          />

          <Tooltip content={<CustomTooltip milestones={milestones} />} />

          {showWhatIf && (
            <Legend
              wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingTop: 8 }}
            />
          )}

          {/* Current age line */}
          <ReferenceLine
            x={currentAge}
            stroke="var(--accent)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            label={{
              value: 'Today',
              position: 'insideTopLeft',
              fill: 'var(--accent)',
              fontSize: 10,
              fontWeight: 700,
              fontFamily: 'Inter',
            }}
          />

          {/* Milestone reference lines */}
          {milestones.map(m => (
            <ReferenceLine
              key={m.id}
              x={m.age}
              stroke={CATEGORY_CONFIG[m.category].borderColor}
              strokeWidth={1}
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
          ))}

          {/* What-if area */}
          {showWhatIf && (
            <Area
              type="monotone"
              dataKey="whatIfBalance"
              name="What-If Scenario"
              stroke="#22C55E"
              strokeWidth={1.5}
              strokeDasharray="5 3"
              fill="url(#whatIfGrad)"
              dot={false}
              animationDuration={800}
            />
          )}

          {/* Main projection */}
          <Area
            type="monotone"
            dataKey="balance"
            name="Current Projection"
            stroke="#4F6EF7"
            strokeWidth={2.5}
            fill="url(#balanceGrad)"
            dot={false}
            animationDuration={1000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
