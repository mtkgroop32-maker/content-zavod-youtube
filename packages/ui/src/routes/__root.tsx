import { Outlet } from '@tanstack/react-router';
import { CourseTree } from '../components/CourseTree.js';
import { ContextPanel } from '../components/ContextPanel.js';
import { DaemonStatus } from '../components/DaemonStatus.js';

export function RootComponent() {
  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <header
        style={{
          borderBottom: '1px solid #e5e7eb',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          backgroundColor: '#ffffff',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#111827' }}>
          GSD Learning Platform
        </h1>
        <DaemonStatus />
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <aside
          style={{
            width: 240,
            flexShrink: 0,
            borderRight: '1px solid #e5e7eb',
            overflowY: 'auto',
            padding: '16px 12px',
            backgroundColor: '#f9fafb',
          }}
        >
          <CourseTree />
        </aside>

        <main style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
          <Outlet />
        </main>

        <ContextPanel />
      </div>
    </div>
  );
}
