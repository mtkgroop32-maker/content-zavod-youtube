import { Link } from '@tanstack/react-router';
import { useDashboard } from '../stores/dashboardStore.js';
import type { ModuleStat } from '@gsd/shared';

interface ModuleCardProps {
  mod: ModuleStat;
}

function ModuleCard({ mod }: ModuleCardProps) {
  return (
    <div
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: '20px 24px',
        backgroundColor: '#ffffff',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#111827' }}>
          {mod.title}
        </h3>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: mod.completionPct === 100 ? '#16a34a' : '#6b7280',
          }}
        >
          {mod.completionPct}%
        </span>
      </div>

      <div
        style={{
          height: 6,
          borderRadius: 3,
          background: '#f3f4f6',
          overflow: 'hidden',
          marginBottom: 10,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${mod.completionPct}%`,
            background: mod.completionPct === 100 ? '#16a34a' : '#3b82f6',
            borderRadius: 3,
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
        {mod.completedCount} / {mod.lessonCount} lessons complete
        {mod.unlockedCount > mod.completedCount && (
          <span style={{ marginLeft: 8, color: '#3b82f6' }}>
            · {mod.unlockedCount - mod.completedCount} in progress
          </span>
        )}
      </p>
    </div>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
    return <div style={{ color: '#9ca3af', fontSize: 14 }}>Loading dashboard...</div>;
  }

  if (isError || !data) {
    return (
      <div style={{ fontSize: 14 }}>
        <strong style={{ color: '#ef4444' }}>Bridge daemon not running.</strong>
        <p style={{ marginTop: 4, color: '#6b7280' }}>
          Start it with: <code>pnpm --filter @gsd/bridge dev</code>
        </p>
      </div>
    );
  }

  const allDone = data.completedLessons === data.totalLessons && data.totalLessons > 0;

  return (
    <div style={{ maxWidth: 680 }}>
      <div
        style={{
          marginBottom: 32,
          padding: '24px 28px',
          border: '1px solid #e5e7eb',
          borderRadius: 10,
          backgroundColor: '#f9fafb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: 20, fontWeight: 800, color: '#111827' }}>
            Your Progress
          </h2>
          <p style={{ margin: '0 0 12px 0', fontSize: 14, color: '#6b7280' }}>
            {data.completedLessons} of {data.totalLessons} lessons complete —{' '}
            <strong style={{ color: '#111827' }}>{data.overallPct}%</strong>
          </p>
          <div
            style={{
              height: 8,
              width: 260,
              borderRadius: 4,
              background: '#e5e7eb',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${data.overallPct}%`,
                background: allDone ? '#16a34a' : '#3b82f6',
                borderRadius: 4,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {allDone ? (
          <div style={{ fontSize: 14, fontWeight: 600, color: '#16a34a', flexShrink: 0 }}>
            All done!
          </div>
        ) : data.continueLessonId ? (
          <Link
            to="/lesson/$lessonId"
            params={{ lessonId: data.continueLessonId }}
            style={{
              display: 'inline-block',
              padding: '10px 20px',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 14,
              borderRadius: 6,
              textDecoration: 'none',
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            Continue Learning →
          </Link>
        ) : (
          <div style={{ fontSize: 14, color: '#6b7280', flexShrink: 0 }}>
            <strong style={{ display: 'block', color: '#111827', marginBottom: 4 }}>
              Get Started
            </strong>
            Select a lesson from the sidebar.
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {data.modules.map((mod) => (
          <ModuleCard key={mod.moduleId} mod={mod} />
        ))}
      </div>
    </div>
  );
}
