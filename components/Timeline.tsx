import { useRef, useState, useCallback } from 'react';
import { Milestone, ZoomLevel, MilestoneStatus } from '../types';
import { CATEGORY_CONFIG } from '../data/milestoneTemplates';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/financialCalculations';

interface TimelineProps {
  startAge: number;
  endAge: number;
  currentAge: number;
  milestones: Milestone[];
  milestoneStatuses: MilestoneStatus[];
  zoomLevel: ZoomLevel;
  onMilestoneMove: (id: string, newAge: number) => void;
  onMilestoneClick: (milestone: Milestone) => void;
}

const PX_PER_YEAR: Record<ZoomLevel, number> = {
  'full': 30,
  'decade': 60,
  'five-year': 120,
};

export const Timeline: React.FC<TimelineProps> = ({
  startAge, endAge, currentAge, milestones, milestoneStatuses, zoomLevel,
  onMilestoneMove, onMilestoneClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dragAge, setDragAge] = useState<number | null>(null);

  const pxPerYear = PX_PER_YEAR[zoomLevel];
  const totalWidth = (endAge - startAge) * pxPerYear + 80;
  const ages = Array.from({ length: endAge - startAge + 1 }, (_, i) => startAge + i);

  const xForAge = (age: number) => (age - startAge) * pxPerYear + 40;
  const ageForX = (x: number) => Math.round((x - 40) / pxPerYear) + startAge;

  const handleDragStart = useCallback((id: string) => {
    setDraggingId(id);
  }, []);

  const handleDrag = useCallback((id: string, event: any, info: any) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left + containerRef.current.scrollLeft;
    const age = Math.max(startAge, Math.min(endAge, ageForX(x)));
    setDragAge(age);
  }, [startAge, endAge, pxPerYear]);

  const handleDragEnd = useCallback((id: string, event: any, info: any) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left + containerRef.current.scrollLeft;
    const age = Math.max(startAge, Math.min(endAge, ageForX(x)));
    onMilestoneMove(id, age);
    setDraggingId(null);
    setDragAge(null);
  }, [startAge, endAge, pxPerYear, onMilestoneMove]);

  const getStatus = (id: string) => milestoneStatuses.find(s => s.milestoneId === id);

  return (
    <div
      ref={containerRef}
      className="timeline-container"
      style={{
        width: '100%',
        overflowX: 'auto',
        overflowY: 'hidden',
        position: 'relative',
        background: 'var(--bg-base)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border)',
        userSelect: 'none',
      }}
    >
      <div style={{ position: 'relative', width: totalWidth, height: 160 }}>
        {/* Grid lines */}
        {ages.map(age => {
          const x = xForAge(age);
          const isDecade = age % 10 === 0;
          const isFive = age % 5 === 0;
          const isCurrent = age === currentAge;
          if (!isDecade && !isFive && !isCurrent && zoomLevel === 'full') return null;
          if (!isDecade && !isCurrent && zoomLevel === 'decade' && !isFive) return null;

          return (
            <div key={age} style={{ position: 'absolute', left: x, top: 0, bottom: 0 }}>
              <div style={{
                width: isCurrent ? 2 : 1,
                height: '100%',
                background: isCurrent
                  ? 'var(--accent)'
                  : isDecade
                    ? 'var(--border-light)'
                    : 'var(--border)',
                opacity: isCurrent ? 0.9 : isDecade ? 0.6 : 0.35,
              }} />
              {(isDecade || isFive || isCurrent) && (
                <div style={{
                  position: 'absolute',
                  top: 8,
                  left: 4,
                  fontSize: isCurrent ? '0.6875rem' : '0.625rem',
                  fontWeight: isCurrent ? 700 : isDecade ? 600 : 400,
                  color: isCurrent ? 'var(--accent)' : isDecade ? 'var(--text-secondary)' : 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                }}>
                  {age}{isCurrent && <span style={{ display: 'block', fontSize: '0.5625rem', color: 'var(--accent)' }}>NOW</span>}
                </div>
              )}
            </div>
          );
        })}

        {/* Centre axis line */}
        <div style={{
          position: 'absolute',
          left: 0, right: 0,
          top: '50%', height: 2,
          background: 'var(--border)',
          transform: 'translateY(-50%)',
        }} />

        {/* Milestone markers */}
        {milestones.map(milestone => {
          const x = xForAge(draggingId === milestone.id && dragAge !== null ? dragAge : milestone.age);
          const status = getStatus(milestone.id);
          const cat = CATEGORY_CONFIG[milestone.category];
          const isHovered = hoveredId === milestone.id;
          const isDragging = draggingId === milestone.id;

          return (
            <motion.div
              key={milestone.id}
              drag="x"
              dragMomentum={false}
              dragElastic={0}
              dragConstraints={containerRef}
              onDragStart={() => handleDragStart(milestone.id)}
              onDrag={(e, info) => handleDrag(milestone.id, e, info)}
              onDragEnd={(e, info) => handleDragEnd(milestone.id, e, info)}
              onMouseEnter={() => setHoveredId(milestone.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => !draggingId && onMilestoneClick(milestone)}
              style={{
                position: 'absolute',
                left: x,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                cursor: 'grab',
                zIndex: isDragging ? 20 : isHovered ? 10 : 5,
              }}
              whileDrag={{ scale: 1.12, cursor: 'grabbing', zIndex: 20 }}
              whileHover={{ scale: 1.05 }}
            >
              {/* Vertical connector */}
              <div style={{
                position: 'absolute',
                left: '50%',
                bottom: '100%',
                width: 1,
                height: 24,
                background: cat.borderColor,
                opacity: 0.5,
              }} />

              {/* Bubble */}
              <div style={{
                width: 40, height: 40,
                borderRadius: 'var(--radius-md)',
                background: cat.color,
                border: `2px solid ${status?.status === 'on-track' ? '#22C55E' : status?.status === 'at-risk' ? '#F59E0B' : cat.borderColor}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.125rem',
                boxShadow: isDragging ? `0 4px 20px ${cat.borderColor}60` : undefined,
                transition: 'box-shadow 0.15s',
              }}>
                {cat.icon}
              </div>

              {/* Status dot */}
              {status && (
                <div style={{
                  position: 'absolute', top: -4, right: -4,
                  width: 14, height: 14, borderRadius: '50%',
                  background: status.status === 'on-track' ? '#22C55E' : '#F59E0B',
                  border: '2px solid var(--bg-base)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.5rem', color: '#fff', fontWeight: 700,
                }}>
                  {status.status === 'on-track' ? '✓' : '!'}
                </div>
              )}

              {/* Label */}
              <div style={{
                position: 'absolute',
                top: '100%',
                left: '50%',
                transform: 'translateX(-50%)',
                marginTop: 6,
                fontSize: '0.6rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                maxWidth: 84,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
              }}>
                {milestone.label || '(Unnamed)'}
              </div>

              {/* Hover tooltip */}
              <AnimatePresence>
                {isHovered && !isDragging && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: 'absolute',
                      bottom: '110%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '10px 14px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                      zIndex: 50,
                      pointerEvents: 'none',
                      minWidth: 180,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-primary)', marginBottom: 6 }}>
                      {milestone.label || '(Unnamed)'}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <Row label="Age" value={`${milestone.age}`} />
                      <Row label="Cost" value={formatCurrency(milestone.cost)} />
                      <Row label="Category" value={cat.label} />
                      {status && (
                        <>
                          <Row label="Balance then" value={formatCurrency(status.balance)} />
                          {status.status === 'on-track'
                            ? <div style={{ marginTop: 4, fontSize: '0.75rem', color: '#22C55E', fontWeight: 600 }}>✓ On Track</div>
                            : <div style={{ marginTop: 4, fontSize: '0.75rem', color: '#F59E0B', fontWeight: 600 }}>⚠ Short by {formatCurrency(status.shortfall ?? 0)}</div>
                          }
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {/* Dragging age label */}
        {draggingId && dragAge !== null && (
          <div style={{
            position: 'absolute',
            left: xForAge(dragAge),
            top: 8,
            transform: 'translateX(-50%)',
            background: 'var(--accent)',
            color: '#fff',
            borderRadius: 'var(--radius-sm)',
            padding: '2px 8px',
            fontSize: '0.6875rem',
            fontWeight: 700,
            pointerEvents: 'none',
            zIndex: 30,
          }}>
            Age {dragAge}
          </div>
        )}
      </div>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: '0.75rem' }}>
    <span style={{ color: 'var(--text-muted)' }}>{label}</span>
    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{value}</span>
  </div>
);

export { PX_PER_YEAR };
