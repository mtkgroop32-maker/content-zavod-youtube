import { useGSDContext } from '../stores/contextStore.js';

function budgetColor(pct: number): string {
  if (pct < 30) return '#22c55e';
  if (pct < 50) return '#f59e0b';
  if (pct < 70) return '#f97316';
  return '#ef4444';
}

export function ContextPanel() {
  const { data: ctx } = useGSDContext();

  if (!ctx) {
    return (
      <aside
        style={{
          width: 260,
          flexShrink: 0,
          borderLeft: '1px solid #e5e7eb',
          padding: '16px 12px',
          backgroundColor: '#f9fafb',
          fontSize: 13,
        }}
      >
        <p style={{ color: '#9ca3af', margin: 0 }}>Loading context…</p>
      </aside>
    );
  }

  const color = budgetColor(ctx.contextBudget);

  return (
    <aside
      style={{
        width: 260,
        flexShrink: 0,
        borderLeft: '1px solid #e5e7eb',
        padding: '16px 12px',
        backgroundColor: '#f9fafb',
        fontSize: 13,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      <div>
        <div style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', letterSpacing: '0.05em', marginBottom: 4 }}>
          ACTIVE PHASE
        </div>
        <div style={{ fontWeight: 700, color: '#111827' }}>Phase {ctx.phaseNumber}</div>
        <div style={{ color: '#6b7280', marginTop: 2, lineHeight: 1.4 }}>{ctx.activePhase}</div>
      </div>

      <div>
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: '#9ca3af',
            letterSpacing: '0.05em',
            marginBottom: 6,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>CONTEXT BUDGET</span>
          <span style={{ color }}>{ctx.contextBudget}%</span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: '#e5e7eb', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${ctx.contextBudget}%`,
              background: color,
              borderRadius: 3,
              transition: 'width 0.3s ease, background 0.3s ease',
            }}
          />
        </div>
      </div>

      {ctx.tasks.length > 0 && (
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', letterSpacing: '0.05em', marginBottom: 6 }}>
            CURRENT TASKS
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {ctx.tasks.map((task) => (
              <li
                key={task.id}
                style={{
                  paddingLeft: task.indent * 12,
                  color: task.completed ? '#9ca3af' : '#374151',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 6,
                  lineHeight: 1.4,
                }}
              >
                <span style={{ flexShrink: 0, marginTop: 1, color: task.completed ? '#22c55e' : '#d1d5db' }}>
                  {task.completed ? '✓' : '○'}
                </span>
                <span>{task.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ marginTop: 'auto', fontSize: 11, color: '#9ca3af' }}>
        {new Date(ctx.lastUpdated).toLocaleTimeString()}
      </div>
    </aside>
  );
}
